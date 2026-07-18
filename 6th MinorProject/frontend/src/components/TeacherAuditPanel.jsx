import { useState, useEffect } from "react";
import { Check, AlertTriangle, MessageSquare, Plus, Save, Award, FileText, CheckCircle, HelpCircle, Eye, CheckSquare } from "lucide-react";
import { storage } from "../services/storage";
import { useToast } from "../context/ToastContext";

export default function TeacherAuditPanel({ onUpdate }) {
  const { showToast } = useToast();
  
  // States loaded from storage
  const [files, setFiles] = useState(() => storage.getFiles("academics"));
  const [analysis, setAnalysis] = useState(() => storage.getAnalysis("academicsAnalysis") || {
    cgpa: 0,
    scale: 10,
    score: 0,
    hasBacklogs: false,
    backlogCount: 0,
    semesters: [],
    trend: "stable",
    summary: "No academic data available."
  });

  // Local states
  const [fileRemarks, setFileRemarks] = useState({});
  const [semesters, setSemesters] = useState([]);
  const [newSem, setNewSem] = useState({ semester: "", sgpa: "", has_backlog: false });
  
  // UX improvements for teachers
  const [selectedFileForPreview, setSelectedFileForPreview] = useState(null);
  const [rightPanelTab, setRightPanelTab] = useState("override"); // "override" | "preview"

  // Load initial data
  useEffect(() => {
    const initialRemarks = {};
    files.forEach(f => {
      initialRemarks[f.id] = f.teacherRemarks || "";
    });
    setFileRemarks(initialRemarks);
    setSemesters(analysis.semesters || []);
    if (files.length > 0 && !selectedFileForPreview) {
      setSelectedFileForPreview(files[0]);
    }
  }, [files, analysis]);

  // Handle individual file verification
  const handleVerifyFile = (fileId, status) => {
    const remarks = fileRemarks[fileId] || "";
    const updatedFiles = storage.updateFileVerification("academics", fileId, {
      verificationStatus: status,
      teacherRemarks: remarks
    });
    setFiles(updatedFiles);
    showToast({
      type: "success",
      title: "Document audited",
      message: `Document status set to ${status}.`
    });
    if (onUpdate) onUpdate();
  };

  const handleRemarkChange = (fileId, value) => {
    setFileRemarks(prev => ({ ...prev, [fileId]: value }));
  };

  // Bulk verification helper
  const handleVerifyAll = () => {
    if (!files.length) return;
    let updatedFiles = files;
    files.forEach(file => {
      updatedFiles = storage.updateFileVerification("academics", file.id, {
        verificationStatus: "verified",
        teacherRemarks: fileRemarks[file.id] || "Verified by batch audit."
      });
    });
    setFiles(updatedFiles);
    showToast({
      type: "success",
      title: "Bulk verification complete",
      message: "All marksheets have been verified."
    });
    if (onUpdate) onUpdate();
  };

  // Override semester values inline
  const handleSemChange = (index, field, value) => {
    const nextSems = [...semesters];
    nextSems[index] = { ...nextSems[index], [field]: value };
    setSemesters(nextSems);
  };

  // Add a new semester manual entry
  const handleAddSemester = (e) => {
    e.preventDefault();
    const semNum = parseInt(newSem.semester);
    const sgpaVal = parseFloat(newSem.sgpa);
    
    if (isNaN(semNum) || isNaN(sgpaVal) || sgpaVal < 0 || sgpaVal > 10) {
      showToast({
        type: "error",
        title: "Invalid Input",
        message: "Please enter a valid semester number and SGPA between 0 and 10."
      });
      return;
    }

    if (semesters.some(s => s.semester === semNum)) {
      showToast({
        type: "error",
        title: "Duplicate Semester",
        message: `Semester ${semNum} already exists.`
      });
      return;
    }

    const nextSems = [...semesters, { semester: semNum, sgpa: sgpaVal, has_backlog: newSem.has_backlog }];
    nextSems.sort((a, b) => a.semester - b.semester);
    setSemesters(nextSems);
    setNewSem({ semester: "", sgpa: "", has_backlog: false });
    showToast({
      type: "success",
      title: "Semester added",
      message: `Semester ${semNum} added to local draft.`
    });
  };

  // Recalculate CGPA and save overrides
  const handleSaveAudit = () => {
    if (semesters.length === 0) {
      showToast({
        type: "error",
        title: "No semesters",
        message: "Add at least one semester before saving the audit."
      });
      return;
    }

    const sgpaValues = semesters.map(s => s.sgpa);
    const totalSgpa = sgpaValues.reduce((sum, val) => sum + val, 0);
    const newCgpa = parseFloat((totalSgpa / semesters.length).toFixed(2));
    const hasBacklogs = semesters.some(s => s.has_backlog);
    const backlogCount = semesters.filter(s => s.has_backlog).length;

    // Calculate score
    let score = 40;
    if (newCgpa >= 8.5) score = 95;
    else if (newCgpa >= 7.5) score = 80;
    else if (newCgpa >= 6.5) score = 60;
    if (hasBacklogs) score = Math.max(0, score - 15);

    // Calculate trend
    let trend = "stable";
    if (semesters.length >= 2) {
      const delta = semesters[semesters.length - 1].sgpa - semesters[0].sgpa;
      if (delta > 0.2) trend = "increasing";
      else if (delta < -0.2) trend = "decreasing";
    }

    const updatedAnalysis = {
      ...analysis,
      cgpa: newCgpa,
      hasBacklogs,
      backlogCount,
      semesters,
      score,
      trend,
      summary: `Audited by Teacher: Overall CGPA recalculated to ${newCgpa}/10 ${hasBacklogs ? "with" : "without"} active backlogs.`
    };

    storage.setAnalysis("academicsAnalysis", updatedAnalysis);
    setAnalysis(updatedAnalysis);
    
    showToast({
      type: "success",
      title: "Audit Saved",
      message: "Academic record and CGPA overrides updated successfully."
    });
    if (onUpdate) onUpdate();
  };

  return (
    <div className="space-y-6">
      {/* Student Details Header Card (Solid White with red/black combinations) */}
      <div className="bg-white border border-slate-200 dark:border-slate-800 dark:bg-slate-950 rounded-[24px] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-red-600">Student Profile Audit</span>
          <h2 className="mt-1 text-2xl font-black text-slate-900 dark:text-white">Student User</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">Roll Number: <span className="font-semibold text-slate-700 dark:text-slate-200">2026CS1089</span> | Branch: Computer Science & Engineering</p>
        </div>
        <div className="flex gap-3">
          <div className="rounded-xl bg-slate-50 border border-slate-200 dark:bg-slate-900/60 dark:border-slate-800 px-4 py-2 text-center">
            <span className="text-xs text-slate-500">CGPA</span>
            <p className="text-lg font-bold text-red-600">{analysis.cgpa} / 10</p>
          </div>
          <div className="rounded-xl bg-slate-50 border border-slate-200 dark:bg-slate-900/60 dark:border-slate-800 px-4 py-2 text-center">
            <span className="text-xs text-slate-500">Active Backlogs</span>
            <p className={`text-lg font-bold ${analysis.hasBacklogs ? 'text-red-600 font-extrabold' : 'text-slate-900 dark:text-white'}`}>
              {analysis.hasBacklogs ? analysis.backlogCount : "None"}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        {/* LEFT: File Audit List & Checklist (Solid White) */}
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 dark:border-slate-800 dark:bg-slate-950 rounded-[24px] p-6 shadow-sm">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <FileText className="text-red-600" size={22} />
                  Marksheet Checklist
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Select a document to preview it side-by-side.
                </p>
              </div>
              {files.length > 0 && (
                <button
                  onClick={handleVerifyAll}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-black text-white hover:bg-red-600 px-3 py-1.5 text-xs font-semibold transition-all"
                >
                  <CheckSquare size={14} />
                  Verify All
                </button>
              )}
            </div>

            <div className="mt-6 space-y-4">
              {files.length ? (
                files.map(file => (
                  <div
                    key={file.id}
                    onClick={() => {
                      setSelectedFileForPreview(file);
                      setRightPanelTab("preview");
                    }}
                    className={`rounded-2xl border p-4 cursor-pointer transition-all ${
                      selectedFileForPreview?.id === file.id
                        ? 'border-red-600 bg-red-50/40 dark:border-red-500/40 dark:bg-red-950/10'
                        : 'border-slate-200 bg-slate-50/50 hover:border-red-500/30 dark:border-slate-800 dark:bg-slate-900/10'
                    }`}
                  >
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="truncate font-semibold text-slate-900 dark:text-white text-sm">{file.name}</p>
                          <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                            file.verificationStatus === 'verified' ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' :
                            file.verificationStatus === 'flagged' ? 'bg-red-500/15 text-red-600 dark:text-red-400' : 
                            'bg-slate-500/15 text-slate-600 dark:text-slate-400'
                          }`}>
                            {file.verificationStatus || 'Pending'}
                          </span>
                        </div>
                      </div>

                      <div className="flex gap-2" onClick={e => e.stopPropagation()}>
                        <button
                          onClick={() => handleVerifyFile(file.id, "verified")}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2.5 py-1.5 text-xs font-semibold text-emerald-600 hover:bg-emerald-500/25 transition-all"
                        >
                          <Check size={12} />
                          Verify
                        </button>
                        <button
                          onClick={() => handleVerifyFile(file.id, "flagged")}
                          className="inline-flex items-center gap-1 rounded-lg bg-red-500/15 px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-500/25 transition-all"
                        >
                          <AlertTriangle size={12} />
                          Flag
                        </button>
                      </div>
                    </div>

                    <div className="mt-3 relative" onClick={e => e.stopPropagation()}>
                      <MessageSquare className="absolute left-3 top-3 text-slate-400" size={14} />
                      <input
                        type="text"
                        placeholder="Teacher review remarks/feedback..."
                        value={fileRemarks[file.id] || ""}
                        onChange={(e) => handleRemarkChange(file.id, e.target.value)}
                        onBlur={() => handleVerifyFile(file.id, file.verificationStatus || "pending")}
                        className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-4 text-xs text-slate-900 outline-none focus:border-red-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-white"
                      />
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 border-2 border-dashed border-slate-200 rounded-2xl dark:border-slate-800">
                  <HelpCircle className="mx-auto text-slate-400 mb-2" size={32} />
                  <p className="text-sm text-slate-500">No student marksheets uploaded for verification.</p>
                </div>
              )}
            </div>
          </div>

          {/* Add Semester Record (Solid White) */}
          <div className="bg-white border border-slate-200 dark:border-slate-800 dark:bg-slate-950 rounded-[24px] p-6 shadow-sm">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Plus className="text-red-600" size={22} />
              Manual Semester Grade Entry
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Directly input semester details below to override extracted OCR errors or add missing records.
            </p>

            <form onSubmit={handleAddSemester} className="mt-5 grid gap-4 sm:grid-cols-3 items-end">
              <label className="block">
                <span className="mb-2 block text-xs font-semibold text-slate-600 dark:text-slate-400">Semester Index</span>
                <input
                  type="number"
                  min="1"
                  max="8"
                  required
                  value={newSem.semester}
                  onChange={e => setNewSem(prev => ({ ...prev, semester: e.target.value }))}
                  placeholder="e.g. 1"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-red-600 focus:bg-white dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                />
              </label>
              <label className="block">
                <span className="mb-2 block text-xs font-semibold text-slate-600 dark:text-slate-400">Semester SGPA / SPI</span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="10"
                  required
                  value={newSem.sgpa}
                  onChange={e => setNewSem(prev => ({ ...prev, sgpa: e.target.value }))}
                  placeholder="e.g. 8.45"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-red-600 focus:bg-white dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                />
              </label>
              <div className="flex flex-col gap-3">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-400 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newSem.has_backlog}
                    onChange={e => setNewSem(prev => ({ ...prev, has_backlog: e.target.checked }))}
                    className="rounded border-slate-300 text-red-600 focus:ring-red-600"
                  />
                  Has Active Backlog?
                </label>
                <button
                  type="submit"
                  className="w-full rounded-xl bg-black text-white hover:bg-red-600 py-2.5 text-sm font-semibold transition-all flex items-center justify-center gap-2"
                >
                  <Plus size={16} />
                  Add Semester
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* RIGHT: Switcher tab between override and PDF preview */}
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 dark:border-slate-800 dark:bg-slate-950 rounded-[24px] p-6 flex flex-col h-[580px] overflow-hidden shadow-sm">
            {/* Right Panel Tabs */}
            <div className="flex border-b border-slate-200 dark:border-slate-800 mb-4 pb-2">
              <button
                type="button"
                onClick={() => setRightPanelTab("override")}
                className={`pb-2 text-sm font-bold transition-all border-b-2 px-4 ${
                  rightPanelTab === "override"
                    ? "border-red-600 text-red-600"
                    : "border-transparent text-slate-500 hover:text-red-600 dark:hover:text-red-400"
                }`}
              >
                Grade Override Console
              </button>
              <button
                type="button"
                onClick={() => setRightPanelTab("preview")}
                className={`pb-2 text-sm font-bold transition-all border-b-2 px-4 flex items-center gap-1.5 ${
                  rightPanelTab === "preview"
                    ? "border-red-600 text-red-600"
                    : "border-transparent text-slate-500 hover:text-red-600 dark:hover:text-red-400"
                }`}
              >
                <Eye size={14} />
                Marksheet PDF Preview
              </button>
            </div>

            {/* Content area based on selected Right Tab */}
            <div className="flex-1 overflow-y-auto">
              {rightPanelTab === "override" ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4 flex-wrap">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Audit student SGPA entries below. Recalculate CGPA after editing.
                    </p>
                    <button
                      onClick={handleSaveAudit}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-black text-white hover:bg-red-600 px-4 py-2 text-xs font-semibold shadow-md transition-all"
                    >
                      <Save size={14} />
                      Save overrides
                    </button>
                  </div>

                  <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden bg-slate-50/50 dark:bg-slate-900/10">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-100 dark:bg-slate-900 text-slate-500 text-xs font-bold uppercase tracking-wider">
                        <tr>
                          <th className="px-4 py-3">Sem</th>
                          <th className="px-4 py-3">SGPA / SPI</th>
                          <th className="px-4 py-3">Backlog</th>
                          <th className="px-4 py-3">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        {semesters.map((sem, index) => (
                          <tr key={sem.semester}>
                            <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">Semester {sem.semester}</td>
                            <td className="px-4 py-3">
                              <input
                                type="number"
                                step="0.01"
                                min="0"
                                max="10"
                                value={sem.sgpa}
                                onChange={e => handleSemChange(index, "sgpa", parseFloat(e.target.value) || 0)}
                                className="w-20 rounded-lg border border-slate-200 bg-white px-2 py-1 text-sm outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white focus:border-red-600"
                              />
                            </td>
                            <td className="px-4 py-3">
                              <label className="inline-flex items-center gap-2 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={sem.has_backlog}
                                  onChange={e => handleSemChange(index, "has_backlog", e.target.checked)}
                                  className="rounded border-slate-300 text-red-600 focus:ring-red-600"
                                />
                                <span className={`text-xs ${sem.has_backlog ? 'text-red-600 font-bold' : 'text-slate-500'}`}>
                                  {sem.has_backlog ? 'Active' : 'Clear'}
                                </span>
                              </label>
                            </td>
                            <td className="px-4 py-3">
                              <button
                                onClick={() => {
                                  const nextSems = semesters.filter(s => s.semester !== sem.semester);
                                  setSemesters(nextSems);
                                }}
                                className="text-xs text-red-600 font-semibold hover:underline"
                              >
                                Remove
                              </button>
                            </td>
                          </tr>
                        ))}
                        {semesters.length === 0 && (
                          <tr>
                            <td colSpan="4" className="text-center py-6 text-slate-500">No semesters tracked yet.</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                /* PDF Marksheet Preview Tab Content */
                <div className="h-full flex flex-col">
                  {selectedFileForPreview ? (
                    <div className="flex-1 bg-slate-100 dark:bg-slate-950 rounded-2xl overflow-hidden relative">
                      <div className="absolute right-3 top-3 z-10 rounded-lg bg-slate-900/60 backdrop-blur-md px-3 py-1.5 text-[10px] font-semibold text-white">
                        Reviewing: {selectedFileForPreview.name}
                      </div>
                      <object
                        data={selectedFileForPreview.dataUrl || selectedFileForPreview.url}
                        type="application/pdf"
                        className="h-full w-full bg-white dark:bg-slate-950"
                      >
                        <iframe
                          title={selectedFileForPreview.name}
                          src={selectedFileForPreview.dataUrl || selectedFileForPreview.url}
                          className="h-full w-full border-0 bg-white dark:bg-slate-950"
                        />
                      </object>
                    </div>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-2xl dark:border-slate-800 p-6 text-center">
                      <FileText className="text-slate-400 mb-2" size={40} />
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">No file selected</p>
                      <p className="text-xs text-slate-500 mt-1">Select any marksheet on the left to review its contents in real-time.</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Transcript Metrics Summary (Solid White with Red text highlights) */}
          <div className="bg-white border border-slate-200 dark:border-slate-800 dark:bg-slate-950 rounded-[24px] p-6 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Award className="text-red-600" size={20} />
              Audited Transcript Metrics
            </h3>
            <div className="mt-4 grid grid-cols-2 gap-4">
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 dark:bg-slate-900 dark:border-slate-800">
                <span className="text-xs text-slate-500 dark:text-slate-400">Cumulative CGPA</span>
                <p className="mt-1 text-2xl font-black text-slate-900 dark:text-white">{analysis.cgpa} / 10</p>
              </div>
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 dark:bg-slate-900 dark:border-slate-800">
                <span className="text-xs text-slate-500 dark:text-slate-400">Total Backlogs</span>
                <p className={`mt-1 text-2xl font-black ${analysis.hasBacklogs ? 'text-red-600' : 'text-slate-900 dark:text-white'}`}>
                  {analysis.hasBacklogs ? analysis.backlogCount : "Clear"}
                </p>
              </div>
            </div>
            <div className="mt-4 rounded-2xl bg-slate-50 border border-slate-200 p-4 dark:bg-slate-900 dark:border-slate-800">
              <span className="text-xs text-slate-500 dark:text-slate-400">System generated audit summary</span>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300 italic">
                "{analysis.summary}"
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

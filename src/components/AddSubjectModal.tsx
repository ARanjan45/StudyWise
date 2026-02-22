"use client";

import { useState } from "react";
import { db, storage } from "@/lib/firebase";
import { collection, addDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

export default function AddSubjectModal({
  closeModalAction,
}: {
  closeModalAction: () => void;
}){
  const [subjectName, setSubjectName] = useState("");
  const [examDate, setExamDate] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!file) return alert("Please upload a PDF");

    try {
      setLoading(true);

      const storageRef = ref(storage, `syllabus/${Date.now()}-${file.name}`);
      await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(storageRef);

      await addDoc(collection(db, "subjects"), {
        subjectName,
        examDate,
        syllabusURL: downloadURL,
        createdAt: new Date(),
      });

      alert("Subject Added 🎉");
      closeModalAction();
    } catch (err) {
      console.error(err);
      alert("Upload failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      onClick={closeModalAction}
      className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-md space-y-4"
      >
        <h2 className="text-2xl font-bold text-gray-900">
          Add New Subject
        </h2>

        <input
          type="text"
          placeholder="Subject Name"
          className="w-full border p-3 rounded-xl"
          value={subjectName}
          onChange={(e) => setSubjectName(e.target.value)}
        />

        <input
          type="date"
          className="w-full border p-3 rounded-xl"
          value={examDate}
          onChange={(e) => setExamDate(e.target.value)}
        />

        <input
          type="file"
          accept="application/pdf"
          onChange={(e) =>
            e.target.files && setFile(e.target.files[0])
          }
        />

        <div className="flex justify-end gap-3 pt-4">
          <button
            onClick={closeModalAction}
            className="px-4 py-2 rounded-xl bg-gray-200 hover:bg-gray-300"
          >
            Cancel
          </button>

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="px-4 py-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700"
          >
            {loading ? "Uploading..." : "Add Subject"}
          </button>
        </div>
      </div>
    </div>
  );
}
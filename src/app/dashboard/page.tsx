"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { signOut } from "firebase/auth";
import { auth, db, storage } from "@/lib/firebase";
import {
  collection,
  addDoc,
  query,
  where,
  getDocs,
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { Menu, ChevronDown } from "lucide-react";

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  const [collapsed, setCollapsed] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);

  const [subjects, setSubjects] = useState<any[]>([]);
  const [subjectName, setSubjectName] = useState("");
  const [examDate, setExamDate] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  // 🔐 Redirect if not logged in
  useEffect(() => {
    if (!loading && !user) {
      router.replace("/signin");
    }
  }, [user, loading, router]);

  // 📥 Fetch subjects
  useEffect(() => {
    if (!user) return;

    const fetchSubjects = async () => {
      const q = query(
        collection(db, "subjects"),
        where("userId", "==", user.uid)
      );

      const snapshot = await getDocs(q);

      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setSubjects(data);
    };

    fetchSubjects();
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  if (!user) return null;

  const handleLogout = async () => {
    await signOut(auth);
    router.push("/signin");
  };

  const handleAddSubject = async () => {
    if (!file) return alert("Please upload a PDF");
    if (!subjectName) return alert("Please enter subject name");

    try {
      setUploading(true);

      const storageRef = ref(storage, `syllabus/${Date.now()}-${file.name}`);
      await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(storageRef);

      await addDoc(collection(db, "subjects"), {
        subjectName,
        examDate,
        syllabusURL: downloadURL,
        createdAt: new Date(),
        userId: user.uid,
      });

      alert("Subject Added 🎉");

      // reset form
      setSubjectName("");
      setExamDate("");
      setFile(null);
      setAddOpen(false);

      // refetch subjects
      const q = query(
        collection(db, "subjects"),
        where("userId", "==", user.uid)
      );
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setSubjects(data);
    } catch (error) {
      console.error(error);
      alert("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      {/* HEADER */}
      <header className="fixed top-0 left-0 right-0 z-40 bg-white shadow px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-semibold">StudyWise</h1>

        <div className="relative">
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-3"
          >
            <img
              src={
                user.photoURL ||
                "https://ui-avatars.com/api/?name=User&background=6366f1&color=fff"
              }
              alt="avatar"
              className="w-8 h-8 rounded-full"
            />
            <ChevronDown size={18} />
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 mt-3 w-52 bg-white shadow-lg p-2 rounded-xl">
              <div className="px-3 py-2 text-sm border-b">
                {user.email}
              </div>
              <button
                onClick={handleLogout}
                className="w-full text-left px-3 py-2 text-sm text-red-600"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </header>

      <div className="flex pt-20 max-w-7xl mx-auto">
        {/* SIDEBAR */}
        <div className={`${collapsed ? "w-20" : "w-64"} transition-all`}>
          <div className="h-[85vh] m-4 bg-white shadow rounded-3xl p-4">
            <div className="flex justify-between mb-8">
              {!collapsed && <h2 className="font-bold">StudyWise</h2>}
              <button onClick={() => setCollapsed(!collapsed)}>
                <Menu size={20} />
              </button>
            </div>
          </div>
        </div>

        {/* MAIN */}
        <div className="flex-1 p-6 space-y-6">
          <div className="bg-white shadow rounded-3xl p-8">
            <h2 className="text-3xl font-bold">
              Hello {user.displayName || "User"} 👋
            </h2>
            <p className="mt-2 text-gray-600">
              Let’s continue your learning journey.
            </p>
          </div>

          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Your Subjects</h2>

            <button
              onClick={() => setAddOpen(true)}
              className="bg-indigo-600 text-white px-4 py-2 rounded-xl"
            >
              + Add Subject
            </button>
          </div>

          {/* SUBJECT GRID */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {subjects.length === 0 ? (
              <p className="text-gray-500">No subjects added yet.</p>
            ) : (
              subjects.map((subject) => (
                <Link
                  href={`/dashboard/subjects/${subject.id}`}
                  key={subject.id}
                  className="block bg-white shadow rounded-2xl p-6 hover:shadow-lg transition"
                >
                  <h3 className="text-lg font-semibold">
                    {subject.subjectName}
                  </h3>
                  <p className="text-sm text-gray-500 mt-2">
                    Exam: {subject.examDate}
                  </p>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>

      {/* MODAL */}
      {addOpen && (
        <div
          onClick={() => setAddOpen(false)}
          className="fixed inset-0 bg-black/30 flex items-center justify-center z-50"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-md space-y-4"
          >
            <h2 className="text-2xl font-bold">Add Subject</h2>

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
                onClick={() => setAddOpen(false)}
                className="px-4 py-2 rounded-xl bg-gray-200"
              >
                Cancel
              </button>

              <button
                onClick={handleAddSubject}
                disabled={uploading}
                className="px-4 py-2 rounded-xl bg-indigo-600 text-white"
              >
                {uploading ? "Uploading..." : "Add Subject"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
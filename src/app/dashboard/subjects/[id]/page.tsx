"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";

export default function SubjectPage() {
  const { id } = useParams();
  const { user, loading } = useAuth();
  const router = useRouter();

  const [subject, setSubject] = useState<any>(null);
  const [pageLoading, setPageLoading] = useState(true);

  // 🔐 Redirect if not logged in
  useEffect(() => {
    if (!loading && !user) {
      router.replace("/signin");
    }
  }, [user, loading, router]);

  // 📄 Fetch Subject + Verify Owner
  useEffect(() => {
    if (!user || !id) return;

    const fetchSubject = async () => {
      try {
        const docRef = doc(db, "subjects", id as string);
        const snapshot = await getDoc(docRef);

        if (!snapshot.exists()) {
          router.replace("/dashboard");
          return;
        }

        const data = snapshot.data();

        // 🚨 OWNER CHECK
        if (data.userId !== user.uid) {
          router.replace("/dashboard");
          return;
        }

        setSubject({ id: snapshot.id, ...data });
      } catch (error) {
        console.error(error);
        router.replace("/dashboard");
      } finally {
        setPageLoading(false);
      }
    };

    fetchSubject();
  }, [user, id, router]);

  if (pageLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading subject...
      </div>
    );
  }

  if (!subject) return null;

  return (
    <div className="min-h-screen p-8 bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <div className="max-w-5xl mx-auto space-y-6">

        <h1 className="text-4xl font-bold">
          {subject.subjectName}
        </h1>

        <p className="text-gray-600">
          Exam Date: {subject.examDate}
        </p>

        <a
          href={subject.syllabusURL}
          target="_blank"
          className="inline-block mt-4 bg-indigo-600 text-white px-4 py-2 rounded-xl"
        >
          View Syllabus PDF
        </a>

      </div>
    </div>
  );
}
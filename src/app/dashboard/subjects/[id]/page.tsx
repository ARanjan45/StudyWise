"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";

export default function SubjectPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user, loading } = useAuth();

  const [subject, setSubject] = useState<any>(null);
  const [pageLoading, setPageLoading] = useState(true);
  const [generatingPlan, setGeneratingPlan] = useState(false);

  // ✅ SANITIZER (CRITICAL)
  const sanitizeTopics = (topics: any[]) =>
    topics.map((t) => ({
      title: String(t.title ?? ""),
      difficulty: t.difficulty ?? "Medium",
      hours: Number(t.hours ?? 2),
    }));

  // 🔐 Redirect if not logged in
  useEffect(() => {
    if (!loading && !user) {
      router.replace("/signin");
    }
  }, [user, loading, router]);

  // 📄 Fetch subject
  useEffect(() => {
    if (!user || !id) return;

    const fetchSubject = async () => {
      try {
        const ref = doc(db, "subjects", id as string);
        const snap = await getDoc(ref);

        if (!snap.exists()) {
          router.replace("/dashboard");
          return;
        }

        const data = snap.data();

        if (data.userId !== user.uid) {
          router.replace("/dashboard");
          return;
        }

        setSubject({ id: snap.id, ...data });
      } catch (err) {
        console.error(err);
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

  // ✅ NORMALIZE TOPICS (old + new data safe)
  const normalizedTopics = (subject.topics || []).map((t: any) =>
    typeof t === "string"
      ? { title: t, difficulty: "Medium", hours: 2 }
      : {
        title: t.title ?? "",
        difficulty: t.difficulty ?? "Medium",
        hours: t.hours ?? 2,
      }
  );
  const groupedPlan = subject.studyPlan
    ? subject.studyPlan.reduce((acc: any, item: any) => {
      if (!acc[item.date]) acc[item.date] = [];
      acc[item.date].push(item);
      return acc;
    }, {})
    : {};

  return (
    <div className="min-h-screen pt-24 p-8 bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <div className="max-w-5xl mx-auto space-y-8">

        {/* HEADER */}
        <div>
          <h1 className="text-4xl font-bold">{subject.subjectName}</h1>
          <p className="text-gray-600 mt-1">
            Exam Date: {subject.examDate}
          </p>
        </div>

        {/* SYLLABUS */}
        {subject.syllabusURL && (
          <a
            href={subject.syllabusURL}
            target="_blank"
            className="inline-block bg-indigo-600 text-white px-4 py-2 rounded-xl"
          >
            View Syllabus PDF
          </a>
        )}

        {/* TOPICS */}
        {normalizedTopics.length > 0 && (
          <div className="bg-white rounded-2xl p-6 shadow">
            <h2 className="text-2xl font-semibold mb-6">Topics</h2>

            <ul className="space-y-4">
              {normalizedTopics.map((topic: any, index: number) => (
                <li
                  key={index}
                  className="bg-gray-50 p-4 rounded-xl space-y-3"
                >
                  {/* Title + Delete */}
                  <div className="flex justify-between items-center">
                    <span className="font-medium text-lg">
                      {topic.title}
                    </span>

                    <button
                      onClick={async () => {
                        const updated = normalizedTopics.filter(
                          (_: any, i: number) => i !== index
                        );

                        const safeTopics = sanitizeTopics(updated);

                        await updateDoc(doc(db, "subjects", subject.id), {
                          topics: safeTopics,
                        });

                        setSubject({ ...subject, topics: safeTopics });
                      }}
                      className="text-red-500 text-sm"
                    >
                      Delete
                    </button>
                  </div>

                  {/* Difficulty */}
                  <div className="flex gap-4 items-center">
                    <label className="text-sm text-gray-600">
                      Difficulty
                    </label>

                    <select
                      value={topic.difficulty}
                      onChange={async (e) => {
                        const updated = [...normalizedTopics];
                        updated[index] = {
                          ...updated[index],
                          difficulty: e.target.value,
                        };

                        const safeTopics = sanitizeTopics(updated);

                        await updateDoc(doc(db, "subjects", subject.id), {
                          topics: safeTopics,
                        });

                        setSubject({ ...subject, topics: safeTopics });
                      }}
                      className="border rounded-lg px-3 py-1"
                    >
                      <option>Easy</option>
                      <option>Medium</option>
                      <option>Hard</option>
                    </select>
                  </div>

                  {/* Hours */}
                  <div className="flex gap-4 items-center">
                    <label className="text-sm text-gray-600">
                      Hours
                    </label>

                    <input
                      type="number"
                      min={1}
                      value={topic.hours}
                      onChange={async (e) => {
                        const updated = [...normalizedTopics];
                        updated[index] = {
                          ...updated[index],
                          hours: Number(e.target.value),
                        };

                        const safeTopics = sanitizeTopics(updated);

                        await updateDoc(doc(db, "subjects", subject.id), {
                          topics: safeTopics,
                        });

                        setSubject({ ...subject, topics: safeTopics });
                      }}
                      className="border rounded-lg px-3 py-1 w-24"
                    />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* GENERATE STUDY PLAN */}
        {normalizedTopics.length > 0 && (
          <button
            onClick={async () => {
              try {
                setGeneratingPlan(true);

                const res = await fetch("/api/generate-study-plan", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    topics: normalizedTopics,
                    examDate: subject.examDate,
                    hoursPerDay: 3, // configurable later
                  }),
                });

                const data = await res.json();

                if (!data.success) {
                  alert("Study plan generation failed");
                  return;
                }

                await updateDoc(doc(db, "subjects", subject.id), {
                  studyPlan: data.studyPlan,
                  studyPlanGeneratedAt: new Date(),
                });

                setSubject({ ...subject, studyPlan: data.studyPlan });

              } catch (err) {
                console.error(err);
                alert("AI failed");
              } finally {
                setGeneratingPlan(false);
              }
            }}
            className="bg-green-600 text-white px-6 py-3 rounded-xl"
          >
            {generatingPlan ? "Generating Study Plan..." : "Generate Study Plan"}
          </button>
        )}

        {subject.studyPlan && (
          <div className="bg-white rounded-2xl p-6 shadow mt-10">
            <h2 className="text-2xl font-semibold mb-6">Study Plan</h2>

            <div className="space-y-6">
              {Object.entries(groupedPlan).map(([date, items]: any) => (
                <div key={date} className="border-l-4 border-indigo-500 pl-4">
                  <h3 className="font-semibold text-lg mb-2">
                    {new Date(date).toDateString()}
                  </h3>

                  <ul className="space-y-2">
                    {items.map((item: any, idx: number) => (
                      <li
                        key={idx}
                        className="flex justify-between bg-gray-50 px-4 py-2 rounded-lg"
                      >
                        <span>{item.topic}</span>
                        <span className="text-gray-600">
                          {item.hours} hrs
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import axios from "axios";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface Submission {
  id: string;
  companyInfo: {
    company_name: string;
    company_uen: string;
  };
  applicantInfo: {
    full_name: string;
    position_with_company: string;
    email: string;
    mobile: string;
  };
}

export default function SubmittedHealthChecks() {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);

  const fetchSubmissions = async (page: number) => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(
        `http://localhost:3001/api/sme-health-checks?page=${page}`
      );
      setSubmissions(response.data.data); // Assuming API returns data in response.data.data
      setTotalPages(response.data.totalPages); // Assuming API returns totalPages
      setCurrentPage(response.data.currentPage); // Assuming API returns currentPage
    } catch (err) {
      console.error("Failed to fetch submissions:", err);
      setError("Failed to fetch submissions. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    console.log(`Fetching submissions for page: ${currentPage}`);
    fetchSubmissions(currentPage);
  }, [currentPage]);

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center p-24">
        <h1 className="text-3xl font-bold text-gray-700">Loading submissions...</h1>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center p-24">
        <h1 className="text-3xl font-bold text-red-600">Error: {error}</h1>
        <p className="mt-4 text-xl">
          <Link href="/" className="text-blue-500 hover:underline">
            Go back to Home
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto bg-white rounded-lg shadow-lg p-6">
        <h1 className="text-3xl  items-center justify-center flex font-bold text-gray-800 mb-6">Submitted Health Checks</h1>

        {submissions.length === 0 ? (
          <div className="text-center py-10">
            <p className="text-xl text-gray-600">No health checks submitted yet.</p>
            <p className="mt-4 text-lg">
              <Link href="/" className="text-blue-500 hover:underline">
                Go back to Home to submit one
              </Link>
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full bg-white border border-gray-200">
                <thead>
                  <tr>
                    <th className="py-3 px-4 border-b text-left text-sm font-semibold text-gray-600">ID</th>
                    <th className="py-3 px-4 border-b text-left text-sm font-semibold text-gray-600">Company UEN</th>
                    <th className="py-3 px-4 border-b text-left text-sm font-semibold text-gray-600">Company Name</th>
                    <th className="py-3 px-4 border-b text-left text-sm font-semibold text-gray-600">Full Name</th>
                    <th className="py-3 px-4 border-b text-left text-sm font-semibold text-gray-600">Position In Company</th>
                    <th className="py-3 px-4 border-b text-left text-sm font-semibold text-gray-600">Email</th>
                  </tr>
                </thead>
                <tbody>
                  {submissions.map((submission) => (
                    <tr key={submission.id} className="hover:bg-gray-50">
                      <td className="py-3 px-4 border-b text-sm text-gray-800">{submission.id}</td>
                      <td className="py-3 px-4 border-b text-sm text-gray-800">{submission.companyInfo.company_uen}</td>
                      <td className="py-3 px-4 border-b text-sm text-gray-800">{submission.companyInfo.company_name}</td>
                      <td className="py-3 px-4 border-b text-sm text-gray-800">{submission.applicantInfo.full_name}</td>
                      <td className="py-3 px-4 border-b text-sm text-gray-800">{submission.applicantInfo.position_with_company}</td>
                      <td className="py-3 px-4 border-b text-sm text-gray-800">{submission.applicantInfo.email}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end items-center mt-6 space-x-2">
              <button
                onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="p-2 border rounded-md text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <span className="text-sm text-gray-700">
                {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className="p-2 border rounded-md text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </>
        )}

        <p className="mt-8 text-lg text-center">
          <Link href="/" className="text-blue-500 hover:underline">
            Go back to Home
          </Link>
        </p>
      </div>
    </div>
  );
}

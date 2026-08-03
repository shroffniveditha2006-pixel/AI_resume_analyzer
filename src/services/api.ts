/**
 * API service layer connected to Java Spring Boot backend.
 * Set VITE_API_BASE_URL in your env to point to your deployed Spring Boot service.
 */

const API_BASE_URL =
  (typeof import.meta !== "undefined" && (import.meta as any).env?.VITE_API_BASE_URL) || "";

export const javaApi = {
  isConfigured: () => Boolean(API_BASE_URL && API_BASE_URL.length > 0),

  analyzeResume: async (file: File, jobDescription: string) => {
    if (!API_BASE_URL) throw new Error("VITE_API_BASE_URL is not set");

    const formData = new FormData();
    formData.append("file", file);
    formData.append("jobDescription", jobDescription);

    const response = await fetch(`${API_BASE_URL}/resumes/analyze`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Java API request failed with status ${response.status}`);
    }

    return await response.json();
  },
};

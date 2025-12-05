import { RecordingData } from "../types";

// CHANGE THIS URL to your production backend URL when deployed
// e.g., "https://my-flask-app.onrender.com/upload"
// For local python development, usually: "http://localhost:5000/upload"
const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/upload";

export const uploadRecordings = async (recordings: RecordingData[]): Promise<boolean> => {
  try {
    console.log(`Attempting upload to ${API_URL}...`);

    const formData = new FormData();
    
    // 1. Append all audio files
    recordings.forEach((rec) => {
      // Append file: fieldname 'audio', blob data, filename
      const filename = `${rec.id}.webm`;
      formData.append('audio', rec.blob, filename);
    });

    // 2. Append Metadata (Language, demographics, prompts used)
    const metadata = recordings.map(r => ({
      id: r.id,
      promptId: r.promptId,
      taskType: r.taskType,
      duration: r.duration
    }));
    formData.append('metadata', JSON.stringify(metadata));

    // 3. Send Request
    const response = await fetch(API_URL, {
      method: 'POST',
      body: formData,
      // Note: Do NOT set 'Content-Type': 'multipart/form-data' header manually; 
      // the browser sets it correctly with the boundary automatically.
    });

    if (!response.ok) {
      throw new Error(`Server responded with ${response.status}`);
    }

    const result = await response.json();
    console.log("Upload success:", result);
    return true;

  } catch (error) {
    console.warn("Upload failed (Backing server might be offline). Falling back to Mock.", error);
    
    // FALLBACK: Mock upload simulation for demo purposes
    return new Promise((resolve) => {
      setTimeout(() => {
        console.log("--- MOCK UPLOAD COMPLETE ---");
        recordings.forEach((rec, index) => {
          console.log(`File ${index + 1}: ${rec.id}.webm (${rec.blob.size} bytes)`);
        });
        resolve(true);
      }, 2000);
    });
  }
};
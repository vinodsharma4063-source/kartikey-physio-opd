"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { createExerciseMediaUpload, finalizeExerciseMediaUpload } from "@/app/actions";

export default function ExerciseMediaUploader({ exerciseId }: { exerciseId: number }) {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function upload() {
    if (!file || busy) return;
    setBusy(true); setMessage("");
    try {
      const signed = await createExerciseMediaUpload(exerciseId, file.name, file.type, file.size);
      const supabase = createClient();
      const { error } = await supabase.storage.from("rehab-media").uploadToSignedUrl(signed.path, signed.token, file, { contentType: file.type, cacheControl: "3600" });
      if (error) throw new Error(error.message);
      await finalizeExerciseMediaUpload(exerciseId, signed.path);
      setFile(null);
      const picker = document.getElementById(`exercise-media-${exerciseId}`) as HTMLInputElement | null;
      if (picker) picker.value = "";
      setMessage("Media सुरक्षित रूप से upload और attach हो गया।");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Upload असफल रहा।");
    } finally { setBusy(false); }
  }
  return <div className="space-y-2">
    <input id={`exercise-media-${exerciseId}`} type="file" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm" onChange={(event) => setFile(event.target.files?.[0] ?? null)} className="block w-full text-xs"/>
    <button type="button" disabled={!file || busy} onClick={upload} className="rounded-lg bg-slate-800 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50">{busy ? "Uploading…" : "Upload / Replace Media"}</button>
    {message && <p role="status" className="text-xs text-slate-600">{message}</p>}
    <p className="text-[11px] text-slate-500">Image: 10 MB तक · Video: 100 MB तक · Private direct upload</p>
  </div>;
}

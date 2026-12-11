import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { addExercise, setExercisePublished, uploadExerciseMedia } from "@/app/actions";
export default async function ExercisesPage(){
 const {supabase,user}=await requireUser();
 const {data:profile}=await supabase.from("user_profiles").select("role").eq("user_id",user.id).maybeSingle();
 const isOwner=profile?.role==="owner";
 const {data,error}=await supabase.from("exercise_library").select("*").order("diagnosis").order("title_hi").limit(300);
 const exercises=await Promise.all((data??[]).map(async (exercise)=>{
   if(!isOwner || !exercise.media_path) return {...exercise,mediaUrl:null};
   const {data:signed}=await supabase.storage.from("rehab-media").createSignedUrl(exercise.media_path,600);
   return {...exercise,mediaUrl:signed?.signedUrl??null};
 }));
 return <main className="min-h-screen p-5 sm:p-8"><div className="mx-auto max-w-6xl"><Link href="/dashboard" className="text-sm font-semibold text-blue-700">← डैशबोर्ड</Link><h1 className="mt-4 text-2xl font-bold">हिंदी व्यायाम लाइब्रेरी</h1>
 <div className="mt-6 grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]"><section className="h-fit rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200"><h2 className="font-bold">नया व्यायाम जोड़ें</h2><form action={addExercise} className="mt-4 space-y-3">
 <label className="block text-sm">निदान / बीमारी<input name="diagnosis" required placeholder="जैसे Frozen Shoulder" className="mt-1 w-full rounded-lg border p-2"/></label><label className="block text-sm">व्यायाम का नाम (हिंदी)<input name="title_hi" required className="mt-1 w-full rounded-lg border p-2"/></label><label className="block text-sm">रिहैब चरण<select name="rehab_phase" className="mt-1 w-full rounded-lg border p-2"><option>Initial</option><option>Intermediate</option><option>Advanced</option><option>Maintenance</option></select></label><label className="block text-sm">कैसे करें (सरल हिंदी)<textarea name="instructions_hi" required rows={4} className="mt-1 w-full rounded-lg border p-2"/></label><label className="block text-sm">उद्देश्य<textarea name="purpose_hi" rows={2} className="mt-1 w-full rounded-lg border p-2"/></label><label className="block text-sm">शुरुआती स्थिति<input name="starting_position_hi" className="mt-1 w-full rounded-lg border p-2"/></label><div className="grid grid-cols-2 gap-2"><label className="text-sm">दोहराव / सेट<input name="repetitions" className="mt-1 w-full rounded-lg border p-2"/></label><label className="text-sm">अवधि<input name="duration" className="mt-1 w-full rounded-lg border p-2"/></label></div><label className="block text-sm">सावधानियाँ<textarea name="precautions_hi" rows={2} className="mt-1 w-full rounded-lg border p-2"/></label><label className="block text-sm">वीडियो क्वालिटी<select name="video_quality" className="mt-1 w-full rounded-lg border p-2"><option>720p</option><option>480p</option><option>1080p</option></select></label><button className="w-full rounded-lg bg-blue-700 px-4 py-3 font-semibold text-white">व्यायाम सेव करें</button>
 </form></section><section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200"><h2 className="font-bold">सेव किए गए व्यायाम</h2>{error?<p className="mt-4 text-rose-700">{error.message}</p>:<div className="mt-4 grid gap-3 md:grid-cols-2">{exercises.map(e=><article key={e.id} className="rounded-xl border border-slate-200 p-4"><p className="text-xs font-semibold text-teal-700">{e.diagnosis} · {e.rehab_phase}</p><h3 className="mt-1 font-bold">{e.title_hi}</h3><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">{e.instructions_hi}</p>{e.purpose_hi&&<p className="mt-2 text-sm"><b>उद्देश्य:</b> {e.purpose_hi}</p>}<p className="mt-2 text-xs text-slate-500">{e.repetitions??""} {e.duration??""} · {e.video_quality}</p>
 {isOwner&&<div className="mt-3 rounded-lg bg-slate-50 p-3">
   {e.media_path?<p className="mb-2 text-xs text-emerald-700">Private media जुड़ा है</p>:<p className="mb-2 text-xs text-slate-500">अभी कोई media नहीं है</p>}
   {e.mediaUrl&&e.media_path&&/\\.(mp4|webm)$/i.test(e.media_path)?<video className="mb-3 max-h-48 w-full rounded-lg" src={e.mediaUrl} controls playsInline controlsList="nodownload"/>:null}
   {e.mediaUrl&&e.media_path&&/\\.(jpg|jpeg|png|webp)$/i.test(e.media_path)?<img className="mb-3 max-h-48 rounded-lg object-contain" src={e.mediaUrl} alt={e.title_hi}/>:null}
   <form action={uploadExerciseMedia} className="space-y-2">
     <input type="hidden" name="exercise_id" value={e.id}/>
     <input name="media_file" type="file" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm" required className="block w-full text-xs"/>
     <button className="rounded-lg bg-slate-800 px-3 py-2 text-xs font-semibold text-white">Upload / Replace Media</button>
     <p className="text-[11px] text-slate-500">Image: 10 MB तक · Video: 100 MB तक · Private storage</p>
   </form>
 </div>}<div className="mt-3 flex items-center justify-between border-t pt-3"><span className={e.is_published?"text-xs font-semibold text-emerald-700":"text-xs text-slate-500"}>{e.is_published?"पोर्टल पर प्रकाशित":"ड्राफ्ट"}</span><form action={setExercisePublished}><input type="hidden" name="id" value={e.id}/><input type="hidden" name="is_published" value={e.is_published?"false":"true"}/><button className="rounded-lg border px-3 py-1.5 text-xs font-semibold">{e.is_published?"Unpublish":"Publish"}</button></form></div></article>)}</div>}</section></div>
 </div></main>;
}

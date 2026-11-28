const CLOUDINARY_CLOUD = import.meta.env.VITE_CLOUDINARY_CLOUD as string;
const CLOUDINARY_PRESET = import.meta.env.VITE_CLOUDINARY_PRESET as string;

export async function uploadToCloudinary(file: File): Promise<string> {
	const fd = new FormData();
	fd.append("file", file);
	fd.append("upload_preset", CLOUDINARY_PRESET);
	const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD}/image/upload`, {
		method: "POST",
		body: fd,
	});
	if (!res.ok) throw new Error("Photo upload failed");
	const data = await res.json();
	return data.secure_url as string;
}

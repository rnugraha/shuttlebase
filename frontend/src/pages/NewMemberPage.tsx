import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import MemberPhoto from "@/components/MemberPhoto";
import api from "@/lib/api";
import { uploadToCloudinary } from "@/lib/cloudinary";

const levelOptions = [
	{ value: "BEGINNER", label: "Beginner" },
	{ value: "INTERMEDIATE", label: "Intermediate" },
	{ value: "HIGH_INTERMEDIATE", label: "High Intermediate" },
	{ value: "ADVANCED", label: "Advanced" },
	{ value: "PROFESSIONAL", label: "Professional" },
];

export default function NewMemberPage() {
	const navigate = useNavigate();
	const [loading, setLoading] = useState(false);
	const [photoUploading, setPhotoUploading] = useState(false);
	const [error, setError] = useState("");
	const [form, setForm] = useState({
		firstName: "",
		lastName: "",
		email: "",
		phone: "",
		pronoun: "",
		dob: "",
		street: "",
		postcode: "",
		place: "",
		country: "",
		photoUrl: "",
		description: "",
		level: "BEGINNER",
		socialMediaConsent: false,
	});

	const handleChange = (
		e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
	) => {
		setForm({ ...form, [e.target.name]: e.target.value });
	};

	const handlePhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (!file) return;
		setPhotoUploading(true);
		try {
			const url = await uploadToCloudinary(file);
			setForm((f) => ({ ...f, photoUrl: url }));
		} catch {
			setError("Photo upload failed");
		} finally {
			setPhotoUploading(false);
		}
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setLoading(true);
		setError("");

		try {
			await api.post("/members", form);
			navigate("/members");
		} catch (err: any) {
			const errors = err.response?.data?.errors;
			if (errors) {
				const first = Object.values(errors)[0] as string[];
				setError(first[0]);
			} else {
				setError(err.response?.data?.message || "Failed to create member");
			}
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="max-w-2xl px-6 py-8 space-y-6">
			<Button variant="ghost" size="sm" onClick={() => navigate("/members")}>
				← Back
			</Button>

			<Card>
				<CardContent className="pt-6">
					<div className="flex mb-6">
						<MemberPhoto
							photoUrl={form.photoUrl}
							firstName={form.firstName}
							lastName={form.lastName}
							uploading={photoUploading}
							onFileSelected={handlePhoto}
						/>
					</div>
					<form onSubmit={handleSubmit} className="space-y-4">
						{/* Personal */}
						<div className="grid grid-cols-2 gap-4">
							<div className="space-y-2">
								<Label htmlFor="firstName">First name</Label>
								<Input
									id="firstName"
									name="firstName"
									value={form.firstName}
									onChange={handleChange}
									required
								/>
							</div>
							<div className="space-y-2">
								<Label htmlFor="lastName">Last name</Label>
								<Input
									id="lastName"
									name="lastName"
									value={form.lastName}
									onChange={handleChange}
									required
								/>
							</div>
						</div>

						<div className="space-y-2">
							<Label htmlFor="email">Email</Label>
							<Input
								id="email"
								name="email"
								type="email"
								value={form.email}
								onChange={handleChange}
								required
							/>
						</div>

						<div className="grid grid-cols-2 gap-4">
							<div className="space-y-2">
								<Label htmlFor="phone">Phone</Label>
								<Input
									id="phone"
									name="phone"
									value={form.phone}
									onChange={handleChange}
									required
								/>
							</div>
							<div className="space-y-2">
								<Label htmlFor="pronoun">Pronoun</Label>
								<Input
									id="pronoun"
									name="pronoun"
									placeholder="she/her, he/him, they/them"
									value={form.pronoun}
									onChange={handleChange}
									required
								/>
							</div>
						</div>

						<div className="grid grid-cols-2 gap-4">
							<div className="space-y-2">
								<Label htmlFor="dob">Date of birth</Label>
								<Input
									id="dob"
									name="dob"
									type="date"
									value={form.dob}
									onChange={handleChange}
									required
								/>
							</div>
							<div className="space-y-2">
								<Label htmlFor="level">Level</Label>
								<Select
									value={form.level}
									onValueChange={(v) => setForm({ ...form, level: v })}
								>
									<SelectTrigger>
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										{levelOptions.map((o) => (
											<SelectItem key={o.value} value={o.value}>
												{o.label}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
						</div>

						{/* Address */}
						<div className="grid grid-cols-3 gap-4">
							<div className="col-span-2 space-y-2">
								<Label htmlFor="street">Street and house no.</Label>
								<Input
									id="street"
									name="street"
									value={form.street}
									onChange={handleChange}
								/>
							</div>
							<div className="space-y-2">
								<Label htmlFor="postcode">Postcode</Label>
								<Input
									id="postcode"
									name="postcode"
									value={form.postcode}
									onChange={handleChange}
								/>
							</div>
						</div>

						<div className="grid grid-cols-2 gap-4">
							<div className="space-y-2">
								<Label htmlFor="place">Place</Label>
								<Input
									id="place"
									name="place"
									value={form.place}
									onChange={handleChange}
								/>
							</div>
							<div className="space-y-2">
								<Label htmlFor="country">Country</Label>
								<Input
									id="country"
									name="country"
									value={form.country}
									onChange={handleChange}
								/>
							</div>
						</div>

						<div className="space-y-2">
							<Label htmlFor="description">
								Description{" "}
								<span className="text-muted-foreground text-xs">
									(max 150 chars)
								</span>
							</Label>
							<Textarea
								id="description"
								name="description"
								maxLength={150}
								value={form.description}
								onChange={handleChange}
								rows={3}
							/>
						</div>

						{/* Consent */}
						<div className="space-y-3 pt-2">
							<div className="flex items-center gap-3">
								<Checkbox
									id="socialMediaConsent"
									checked={form.socialMediaConsent}
									onCheckedChange={(checked) =>
										setForm({ ...form, socialMediaConsent: !!checked })
									}
								/>
								<Label htmlFor="socialMediaConsent" className="cursor-pointer">
									Social media consent
								</Label>
							</div>
						</div>

						{error && <p className="text-sm text-destructive">{error}</p>}

						<div className="flex gap-2 pt-2">
							<Button type="submit" disabled={loading}>
								{loading ? "Adding..." : "Add member"}
							</Button>
							<Button
								type="button"
								variant="outline"
								onClick={() => navigate("/members")}
							>
								Cancel
							</Button>
						</div>
					</form>
				</CardContent>
			</Card>
		</div>
	);
}

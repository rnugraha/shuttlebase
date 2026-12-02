import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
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
import { paymentColors, statusColors } from "@/lib/memberStatus";

const levelOptions = [
	{ value: "BEGINNER", label: "Beginner" },
	{ value: "INTERMEDIATE", label: "Intermediate" },
	{ value: "HIGH_INTERMEDIATE", label: "High Intermediate" },
	{ value: "ADVANCED", label: "Advanced" },
	{ value: "PROFESSIONAL", label: "Professional" },
];

type Member = {
	id: number;
	firstName: string;
	lastName: string;
	email: string;
	phone: string;
	pronoun: string;
	dob: string;
	street: string | null;
	postcode: string | null;
	place: string | null;
	country: string | null;
	photoUrl: string | null;
	description: string | null;
	socialMediaConsent: boolean;
	level: string;
	status: string;
	paymentStatus: string;
	paidAt: string | null;
	joinedAt: string;
};

const levelLabel = (v?: string) =>
	levelOptions.find((o) => o.value === v)?.label ?? v ?? "";

const formatDate = (v?: string | null) =>
	v ? new Date(v).toLocaleDateString("en-NL") : "";

function toForm(m: Member): Partial<Member> {
	return {
		...m,
		dob: m.dob ? m.dob.split("T")[0] : "",
		paidAt: m.paidAt ? m.paidAt.split("T")[0] : "",
	};
}

function Field({
	label,
	value,
	className,
}: {
	label: string;
	value?: React.ReactNode;
	className?: string;
}) {
	return (
		<div className={className}>
			<dt className="text-xs font-medium text-muted-foreground">{label}</dt>
			<dd className="mt-1 text-sm">
				{value || <span className="text-muted-foreground">—</span>}
			</dd>
		</div>
	);
}

export default function MemberDetailPage() {
	const { id } = useParams();
	const navigate = useNavigate();
	const [loading, setLoading] = useState(true);
	const [saving, setSaving] = useState(false);
	const [photoUploading, setPhotoUploading] = useState(false);
	const [error, setError] = useState("");
	const [success, setSuccess] = useState(false);
	const [form, setForm] = useState<Partial<Member>>({});
	const [member, setMember] = useState<Member>();
	const [editing, setEditing] = useState(false);

	useEffect(() => {
		api.get(`/members/${id}`).then((res) => {
			setMember(res.data);
			setForm(toForm(res.data));
			setLoading(false);
		});
	}, [id]);

	const startEdit = () => {
		if (member) setForm(toForm(member));
		setError("");
		setSuccess(false);
		setEditing(true);
	};

	const cancelEdit = () => {
		if (member) setForm(toForm(member));
		setError("");
		setEditing(false);
	};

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
		setSaving(true);
		setError("");
		setSuccess(false);

		try {
			const res = await api.patch(`/members/${id}`, form);
			setMember(res.data);
			setForm(toForm(res.data));
			setEditing(false);
			setSuccess(true);
			setTimeout(() => setSuccess(false), 3000);
		} catch (err: any) {
			const errors = err.response?.data?.errors;
			if (errors) {
				const first = Object.values(errors)[0] as string[];
				setError(first[0]);
			} else {
				setError(err.response?.data?.message || "Failed to update member");
			}
		} finally {
			setSaving(false);
		}
	};

	const handleDeactivate = async () => {
		if (!confirm("Deactivate this member?")) return;
		await api.delete(`/members/${id}`);
		navigate("/members");
	};

	const handleActivate = async () => {
		if (!confirm("Activate this member?")) return;
		setError("");
		try {
			const res = await api.patch(`/members/${id}`, { status: "ACTIVE" });
			setMember(res.data);
			setForm(toForm(res.data));
		} catch (err: any) {
			setError(err.response?.data?.message || "Failed to activate member");
		}
	};

	if (loading || !member)
		return <div className="p-8 text-muted-foreground">Loading...</div>;

	const address = [
		member.street,
		[member.postcode, member.place].filter(Boolean).join(" "),
		member.country,
	]
		.filter(Boolean)
		.join(", ");

	return (
		<div className="max-w-2xl px-6 py-8 space-y-6">
			<div className="flex items-center justify-between">
				<Button variant="ghost" size="sm" onClick={() => navigate("/members")}>
					← Back
				</Button>
				{!editing && (
					<div className="flex gap-2">
						<Button variant="outline" size="sm" onClick={startEdit}>
							Edit
						</Button>
						{member.status !== "ACTIVE" ? (
							<Button size="sm" onClick={handleActivate}>
								Activate
							</Button>
						) : (
							<Button
								variant="destructive"
								size="sm"
								onClick={handleDeactivate}
							>
								Deactivate
							</Button>
						)}
					</div>
				)}
			</div>

			<Card>
				<CardContent className="pt-6">
					<div className="flex items-center gap-6 mb-6">
						<MemberPhoto
							photoUrl={editing ? form.photoUrl : member.photoUrl}
							firstName={editing ? form.firstName : member.firstName}
							lastName={editing ? form.lastName : member.lastName}
							uploading={photoUploading}
							onFileSelected={editing ? handlePhoto : undefined}
						/>
						<div className="min-w-0">
							<h1 className="text-2xl font-semibold">
								{member.firstName} {member.lastName}
								{member.pronoun && (
									<span className="ml-2 text-sm font-normal text-muted-foreground">
										{member.pronoun}
									</span>
								)}
							</h1>
							<p className="truncate text-sm text-muted-foreground">
								{member.email}
							</p>
							<div className="mt-3 flex flex-wrap gap-2">
								<Badge className={statusColors[member.status]}>
									{member.status}
								</Badge>
								<Badge className={paymentColors[member.paymentStatus]}>
									{member.paymentStatus}
								</Badge>
							</div>
						</div>
					</div>

					{success && !editing && (
						<p className="mb-4 text-sm text-green-600">Saved successfully!</p>
					)}
					{error && !editing && (
						<p className="mb-4 text-sm text-destructive">{error}</p>
					)}

					{!editing ? (
						<dl className="grid grid-cols-2 gap-x-6 gap-y-5 border-t pt-6">
							<Field label="Phone" value={member.phone} />
							<Field label="Date of birth" value={formatDate(member.dob)} />
							<Field label="Level" value={levelLabel(member.level)} />
							<Field label="Joined" value={formatDate(member.joinedAt)} />
							<Field label="Address" value={address} className="col-span-2" />
							<Field
								label="Description"
								value={member.description}
								className="col-span-2 whitespace-pre-line"
							/>
							<Field
								label="Last payment date"
								value={formatDate(member.paidAt)}
							/>
							<Field
								label="Social media consent"
								value={member.socialMediaConsent ? "Yes" : "No"}
							/>
						</dl>
					) : (
						<form onSubmit={handleSubmit} className="space-y-4">
							{/* Personal */}
							<div className="grid grid-cols-2 gap-4">
								<div className="space-y-2">
									<Label htmlFor="firstName">First name</Label>
									<Input
										id="firstName"
										name="firstName"
										value={form.firstName || ""}
										onChange={handleChange}
									/>
								</div>
								<div className="space-y-2">
									<Label htmlFor="lastName">Last name</Label>
									<Input
										id="lastName"
										name="lastName"
										value={form.lastName || ""}
										onChange={handleChange}
									/>
								</div>
							</div>

							<div className="space-y-2">
								<Label htmlFor="email">Email</Label>
								<Input
									id="email"
									name="email"
									type="email"
									value={form.email || ""}
									onChange={handleChange}
								/>
							</div>

							<div className="grid grid-cols-2 gap-4">
								<div className="space-y-2">
									<Label htmlFor="phone">Phone</Label>
									<Input
										id="phone"
										name="phone"
										value={form.phone || ""}
										onChange={handleChange}
									/>
								</div>
								<div className="space-y-2">
									<Label htmlFor="pronoun">Pronoun</Label>
									<Input
										id="pronoun"
										name="pronoun"
										value={form.pronoun || ""}
										onChange={handleChange}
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
										value={form.dob || ""}
										onChange={handleChange}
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
										value={form.street || ""}
										onChange={handleChange}
									/>
								</div>
								<div className="space-y-2">
									<Label htmlFor="postcode">Postcode</Label>
									<Input
										id="postcode"
										name="postcode"
										value={form.postcode || ""}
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
										value={form.place || ""}
										onChange={handleChange}
									/>
								</div>
								<div className="space-y-2">
									<Label htmlFor="country">Country</Label>
									<Input
										id="country"
										name="country"
										value={form.country || ""}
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
									value={form.description || ""}
									onChange={handleChange}
									rows={3}
								/>
							</div>

							{/* Status */}
							<div className="grid grid-cols-2 gap-4">
								<div className="space-y-2">
									<Label htmlFor="status">Status</Label>
									<Select
										value={form.status}
										onValueChange={(v) => setForm({ ...form, status: v })}
									>
										<SelectTrigger>
											<SelectValue />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value="ACTIVE">Active</SelectItem>
											<SelectItem value="INACTIVE">Inactive</SelectItem>
											<SelectItem value="PENDING">Pending</SelectItem>
											<SelectItem value="WAITLIST">Waitlist</SelectItem>
											<SelectItem value="TRYOUT">Tryout</SelectItem>
										</SelectContent>
									</Select>
								</div>
								<div className="space-y-2">
									<Label htmlFor="paymentStatus">Payment status</Label>
									<Select
										value={form.paymentStatus}
										onValueChange={(v) =>
											setForm({ ...form, paymentStatus: v })
										}
									>
										<SelectTrigger>
											<SelectValue />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value="PAID">Paid</SelectItem>
											<SelectItem value="UNPAID">Unpaid</SelectItem>
											<SelectItem value="OVERDUE">Overdue</SelectItem>
											<SelectItem value="EXEMPT">Exempt</SelectItem>
										</SelectContent>
									</Select>
								</div>
							</div>

							<div className="space-y-2">
								<Label htmlFor="paidAt">Last payment date</Label>
								<Input
									id="paidAt"
									name="paidAt"
									type="date"
									value={form.paidAt || ""}
									onChange={handleChange}
								/>
							</div>

							{/* Consent */}
							<div className="space-y-3 pt-2">
								<div className="flex items-center gap-3">
									<Checkbox
										id="socialMediaConsent"
										checked={!!form.socialMediaConsent}
										onCheckedChange={(checked) =>
											setForm({ ...form, socialMediaConsent: !!checked })
										}
									/>
									<Label
										htmlFor="socialMediaConsent"
										className="cursor-pointer"
									>
										Social media consent
									</Label>
								</div>
							</div>

							{error && <p className="text-sm text-destructive">{error}</p>}

							<div className="flex gap-2 pt-2">
								<Button type="submit" disabled={saving}>
									{saving ? "Saving..." : "Save changes"}
								</Button>
								<Button type="button" variant="outline" onClick={cancelEdit}>
									Cancel
								</Button>
							</div>
						</form>
					)}
				</CardContent>
			</Card>
		</div>
	);
}

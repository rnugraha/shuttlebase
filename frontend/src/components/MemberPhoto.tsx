import { Camera01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useRef } from "react";

type Props = {
	photoUrl?: string | null;
	firstName?: string;
	lastName?: string;
	uploading?: boolean;
	onFileSelected?: (e: React.ChangeEvent<HTMLInputElement>) => void;
};

export default function MemberPhoto({
	photoUrl,
	firstName,
	lastName,
	uploading,
	onFileSelected,
}: Props) {
	const inputRef = useRef<HTMLInputElement>(null);
	const initials =
		`${firstName?.[0] ?? ""}${lastName?.[0] ?? ""}`.toUpperCase() || "?";
	const alt = `${firstName ?? ""} ${lastName ?? ""}`.trim() || "Member photo";

	if (!onFileSelected) {
		return (
			<div className="size-48 rounded-full ring-4 ring-background shadow-lg">
				{photoUrl ? (
					<img
						src={photoUrl}
						alt={alt}
						className="size-full rounded-full object-cover"
					/>
				) : (
					<div className="flex size-full items-center justify-center rounded-full bg-gradient-to-br from-primary/20 to-primary/5 text-3xl font-semibold text-primary">
						{initials}
					</div>
				)}
			</div>
		);
	}

	return (
		<div className="flex flex-col items-center gap-3">
			<button
				type="button"
				onClick={() => inputRef.current?.click()}
				disabled={uploading}
				className="group relative size-48 rounded-full ring-4 ring-background shadow-lg outline-offset-4 focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-wait"
				aria-label={photoUrl ? "Change photo" : "Upload photo"}
			>
				{photoUrl ? (
					<img
						src={photoUrl}
						alt={alt}
						className="size-full rounded-full object-cover"
					/>
				) : (
					<div className="flex size-full items-center justify-center rounded-full bg-gradient-to-br from-primary/20 to-primary/5 text-3xl font-semibold text-primary">
						{initials}
					</div>
				)}

				<div className="absolute inset-0 flex flex-col items-center justify-center gap-1 rounded-full bg-black/50 text-xs font-medium text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
					<HugeiconsIcon icon={Camera01Icon} className="size-6" />
					{photoUrl ? "Change" : "Upload"}
				</div>

				{uploading && (
					<div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/50">
						<div className="size-8 animate-spin rounded-full border-2 border-white/40 border-t-white" />
					</div>
				)}

				<span className="absolute right-1 bottom-1 flex size-9 items-center justify-center rounded-full border-2 border-background bg-primary text-primary-foreground shadow">
					<HugeiconsIcon icon={Camera01Icon} className="size-4" />
				</span>
			</button>

			<input
				ref={inputRef}
				id="photo"
				type="file"
				accept="image/*"
				onChange={onFileSelected}
				className="hidden"
			/>

			<p className="text-xs text-muted-foreground">
				{uploading ? "Uploading..." : "Click to upload a photo"}
			</p>
		</div>
	);
}

import type { InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
	label?: string;
	hint?: string;
	error?: string;
	containerClassName?: string;
}

export default function Input({
	label,
	hint,
	error,
	containerClassName = "",
	className = "",
	id,
	...props
}: InputProps) {
	const inputId = id ?? props.name;

	return (
		<div className={containerClassName}>
			{label ? (
				<label htmlFor={inputId} className="mb-1.5 block text-sm font-medium text-slate-300">
					{label}
				</label>
			) : null}

			<input
				id={inputId}
				className={[
					"w-full rounded-xl border bg-slate-950/40 px-4 py-3 text-sm text-white placeholder:text-slate-500 transition-all duration-200 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/40 disabled:cursor-not-allowed disabled:opacity-60",
					error ? "border-red-500/60 focus:border-red-500 focus:ring-red-500/30" : "border-slate-700",
					className,
				]
					.filter(Boolean)
					.join(" ")}
				{...props}
			/>

			{error ? <p className="mt-1.5 text-xs text-red-400">{error}</p> : null}
			{!error && hint ? <p className="mt-1.5 text-xs text-slate-500">{hint}</p> : null}
		</div>
	);
}

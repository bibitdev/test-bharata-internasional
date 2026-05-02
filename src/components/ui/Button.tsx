import type { ButtonHTMLAttributes, ReactNode } from "react";

type ButtonVariant = "primary" | "secondary" | "danger" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	variant?: ButtonVariant;
	size?: ButtonSize;
	fullWidth?: boolean;
	isLoading?: boolean;
	leftIcon?: ReactNode;
	rightIcon?: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
	primary:
		"bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/20 hover:from-blue-500 hover:to-indigo-500",
	secondary:
		"bg-slate-800 text-slate-100 border border-slate-700 hover:bg-slate-700",
	danger:
		"bg-red-500/10 text-red-300 border border-red-500/20 hover:bg-red-500/20",
	ghost: "bg-transparent text-slate-300 hover:bg-slate-800 hover:text-white",
};

const sizeClasses: Record<ButtonSize, string> = {
	sm: "h-9 px-3 text-xs",
	md: "h-11 px-4 text-sm",
	lg: "h-12 px-6 text-sm",
};

export default function Button({
	children,
	variant = "primary",
	size = "md",
	fullWidth = false,
	isLoading = false,
	leftIcon,
	rightIcon,
	className = "",
	disabled,
	...props
}: ButtonProps) {
	const isDisabled = disabled || isLoading;

	return (
		<button
			className={[
				"inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-50",
				variantClasses[variant],
				sizeClasses[size],
				fullWidth ? "w-full" : "",
				className,
			]
				.filter(Boolean)
				.join(" ")}
			disabled={isDisabled}
			{...props}
		>
			{isLoading ? (
				<svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24" aria-hidden="true">
					<circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
					<path
						className="opacity-75"
						fill="currentColor"
						d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
					/>
				</svg>
			) : leftIcon ? (
				<span className="shrink-0">{leftIcon}</span>
			) : null}
			<span>{children}</span>
			{!isLoading && rightIcon ? <span className="shrink-0">{rightIcon}</span> : null}
		</button>
	);
}

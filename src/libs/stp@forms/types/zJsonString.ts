import z from "zod";

export function zJsonString<T extends z.ZodType>(schema: T) {
	return z
		.string()
		.min(1, "Must provide a valid JSON")
		.transform((val, ctx): z.output<T> | typeof z.NEVER => {
			let parsed: unknown;
			try {
				parsed = JSON.parse(val);
			} catch {
				ctx.addIssue({
					code: "custom",
					message: "Invalid JSON format",
				});
				return z.NEVER;
			}

			const result = schema.safeParse(parsed);
			if (!result.success) {
				for (const issue of result.error.issues) {
					ctx.addIssue({
						code: "custom",
						path: issue.path,
						message: issue.message,
					});
				}
				return z.NEVER;
			}

			return result.data;
		});
}

export function zJsonStringTyped<T>(schema: z.ZodType<T, unknown>) {
	return z
		.string()
		.min(2, "Must provide a valid JSON")
		.transform((val, ctx): T | typeof z.NEVER => {
			let parsed: unknown;
			try {
				parsed = JSON.parse(val);
			} catch {
				ctx.addIssue({
					code: "custom",
					message: "Invalid JSON format",
				});
				return z.NEVER;
			}

			const result = schema.safeParse(parsed);
			if (!result.success) {
				const messages = result.error.issues
					.map(
						(issue) =>
							`Error in ${issue.path.join(".") || "root"}: ${issue.message}`,
					)
					.join("; ");
				ctx.addIssue({
					code: "custom",
					message: messages,
				});
				return z.NEVER;
			}

			return result.data;
		});
}

export type Summary = { id: string; story: string; created: string };
export type Result = Summary & {
  criteria: string;
  source: string;
  script: string;
  cases: {
    title: string;
    kind: string;
    suite: string;
    steps: string[];
    expected: string;
  }[];
};
export const base = "/api/generations";
export async function request<T>(url: string, body?: object): Promise<T> {
  const response = await fetch(
    url,
    body
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      : undefined,
  );
  const data = await response.json();
  if (!response.ok)
    throw new Error(
      typeof data.detail === "string"
        ? data.detail
        : "Check your story and acceptance criteria.",
    );
  return data;
}

export const dynamic = "force-static";

export function GET() {
  return new Response("f254b45f92fd1dfa46ec282a2de09606", {
    headers: { "content-type": "text/plain" },
  });
}

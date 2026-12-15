async function run() {
  const base = "http://localhost:5001/api";

  const login = await fetch(`${base}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "employer@test.com", password: "test1234" }),
  });
  const { token } = await login.json();
  console.log("Logged in, token received:", !!token);

  const post = await fetch(`${base}/jobs`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      title: "React Developer",
      company: "Tech Nepal",
      location: "Kathmandu",
      description: "Build web apps with React",
      salary: "60000",
    }),
  });
  console.log("Post job:", post.status, await post.json());

  const list = await fetch(`${base}/jobs`);
  console.log("All jobs:", await list.json());
}
run();
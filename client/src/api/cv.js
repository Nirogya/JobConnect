import api from "./api";

// Downloads a CV without opening a pop-up window
export async function downloadCv(applicationId, filename = "cv") {
  const res = await api.get(`/applications/${applicationId}/cv`, {
    responseType: "blob",
  });

  const url = URL.createObjectURL(res.data);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
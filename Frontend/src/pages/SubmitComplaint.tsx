import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ImagePlus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/services/api";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import LocationPicker from "@/components/LocationPicker";

export default function SubmitComplaint() {
  const navigate = useNavigate();

  const [description, setDescription] = useState("");
  const [location, setLocation] = useState({
    lat: 0,
    lng: 0,
  });

  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState("");

  const [submitting, setSubmitting] = useState(false);

  function handleImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];

    if (!file) return;

    setImage(file);
    setPreview(URL.createObjectURL(file));
  }
async function handleSubmit(
  e: React.FormEvent<HTMLFormElement>
) {
  e.preventDefault();

  if (!description.trim()) {
    toast.error("Please enter the complaint description.");
    return;
  }

  if (location.lat === 0 || location.lng === 0) {
    toast.error("Please select complaint location.");
    return;
  }

  setSubmitting(true);

  try {
    const formData = new FormData();

    formData.append("complaint", description);
    formData.append("latitude", location.lat.toString());
    formData.append("longitude", location.lng.toString());

    if (image) {
      formData.append("image", image);
    }

    const response = await apiRequest("/complaints", {
      method: "POST",
      body: formData,
    });

    // Duplicate complaint
    if (
      response.message ===
      "Complaint merged with existing complaint."
    ) {
      toast.info(
        "This issue has already been reported. You have been added to the existing complaint and will receive all future updates."
      );
    } else {
      toast.success(
        response.message ||
          "Complaint submitted successfully."
      );
    }

    setDescription("");
    setLocation({
      lat: 0,
      lng: 0,
    });
    setImage(null);
    setPreview("");

    const fileInput = document.getElementById(
      "image"
    ) as HTMLInputElement;

    if (fileInput) {
      fileInput.value = "";
    }

    navigate("/citizen");

  } catch (err: any) {

    if (err.status === 400) {
      toast.error(err.message);
    } else if (err.status === 401) {
      toast.error("Please login again.");
      navigate("/login");
    } else {
      toast.error(
        err.message ||
          "Something went wrong."
      );
    }

  } finally {

    setSubmitting(false);

  }
}
  return (
    <div className="min-h-screen bg-background">
      {/* ================= Header ================= */}

      <header className="border-b bg-card">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <Link
              to="/citizen"
              className="rounded-lg border p-2 hover:bg-muted"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>

            <div>
              <h1 className="text-xl font-bold">Submit Complaint</h1>

              <p className="text-sm text-muted-foreground">
                Help us improve your city.
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* ================= Body ================= */}

      <main className="mx-auto max-w-5xl px-6 py-10">
        <form onSubmit={handleSubmit} className="mx-auto max-w-3xl">
          {/* Left Side */}

          <div className="space-y-6">
            <div className="rounded-2xl border bg-card p-6">
              <h2 className="mb-6 text-xl font-semibold">Complaint Details</h2>

              <div className="space-y-5">
                <div>
                  <Label>Description *</Label>

                  <Textarea
                    rows={7}
                    placeholder="Describe the issue in detail..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <Label>Select Complaint Location</Label>

                  <div className="mt-3">
                    <LocationPicker
                      onLocationChange={(lat, lng) => {
                        setLocation({
                          lat,
                          lng,
                        });
                      }}
                    />
                  </div>
                </div>

                <div>
                  <Label>Upload Image</Label>

                  <label
                    htmlFor="image"
                    className="mt-2 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed transition hover:border-primary overflow-hidden"
                  >
                    {preview ? (
                      <img
                        src={preview}
                        alt="Preview"
                        className="h-72 w-full object-cover"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center p-10">
                        <ImagePlus className="mb-3 h-10 w-10 text-muted-foreground" />

                        <p className="font-medium">
                          Upload an image of the issue
                        </p>

                        <p className="text-sm text-muted-foreground">
                          JPG, PNG or JPEG
                        </p>
                      </div>
                    )}
                  </label>

                  <input
                    id="image"
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={handleImage}
                  />

                  {preview && (
                    <Button
                      type="button"
                      variant="outline"
                      className="mt-3"
                      onClick={() => {
                        setImage(null);
                        setPreview("");
                      }}
                    >
                      Remove Image
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>
          <div className="mt-10 flex flex-col items-center gap-4">
            <Button
              type="submit"
              size="lg"
              className="h-14 w-full max-w-md text-lg font-semibold"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Submitting...
                </>
              ) : (
                "Submit Complaint"
              )}
            </Button>

            <Button
              type="button"
              variant="outline"
              size="lg"
              className="h-12 w-full max-w-md"
              onClick={() => navigate("/citizen")}
            >
              Cancel
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
}

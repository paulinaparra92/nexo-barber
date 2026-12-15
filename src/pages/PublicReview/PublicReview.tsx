import { useState } from "react";
import BarbershopLogo from "../../components/ui/BarbershopLogo";
import { IN_THE_CUT_BARBERSHOP_ID, IN_THE_CUT_NAME, useBarbershopDetails } from "../../hooks/useBarbershopDetails";
import "./PublicReview.css";

export default function PublicReview({ branded = false }: { branded?: boolean }) {
    const shop = useBarbershopDetails(branded ? IN_THE_CUT_BARBERSHOP_ID : null);
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState("");
    const token = new URLSearchParams(
        window.location.search
    ).get("token");

    const validToken = /^[0-9a-f]{64}$/.test(token ?? "");
    const pageClass = branded ? "public-review itc-page" : "public-review";
    const brandLogo = branded && (
        <BarbershopLogo
            logoUrl={shop?.logo_url}
            showNameWhenMissing
            name={shop?.name || IN_THE_CUT_NAME}
            className="public-review-shop-logo itc-page-logo"
        />
    );

    async function handleSubmit() {
        if (!validToken || submitting || success) return;

        if (rating < 1 || !comment.trim()) {
            setError("Selecciona las estrellas y escribe tu opinión.");
            return;
        }

        setSubmitting(true);
        setError("");

        try {
            const response = await fetch(
                `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/submit-review`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "apikey": import.meta.env.VITE_SUPABASE_ANON_KEY,
                    },
                    body: JSON.stringify({
                        token,
                        rating,
                        comment: comment.trim(),
                    }),
                }
            );

            if (!response.ok) {
                throw new Error("No fue posible enviar tu opinión.");
            }

            setSuccess(true);
        } catch {
            setError(
                "No pudimos enviar tu opinión. Inténtalo nuevamente."
            );
        } finally {
            setSubmitting(false);
        }
    }
    if (!validToken) {
        return (
            <div className={pageClass}>
                <div className="public-review-card">
                    {brandLogo}
                    <h1>Invitación no válida</h1>
                    <p>
                        Para compartir tu opinión necesitas
                        un enlace de invitación válido.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className={pageClass}>
            <div className="public-review-card">
                {brandLogo}
                <h1>¿Cómo fue tu experiencia?</h1>

                <p>
                    Tu opinión nos ayuda a seguir mejorando.
                </p>

                <div className="public-review-stars">
                    {[1, 2, 3, 4, 5].map((star) => (
                        <button
                            key={star}
                            type="button"
                            onClick={() => setRating(star)}
                            aria-label={`${star} estrellas`}
                        >
                            {star <= rating ? "★" : "☆"}
                        </button>
                    ))}
                </div>

                <textarea
                    placeholder="Cuéntanos cómo fue tu experiencia..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    maxLength={1000}
                />

                <button
                    className={branded ? "public-review-submit itc-primary-action" : "public-review-submit"}
                    type="button"
                    onClick={handleSubmit}
                    disabled={
                        rating === 0 ||
                        !comment.trim() ||
                        submitting ||
                        success
                    }
                >
                    {submitting ? "Enviando opinión..." : "Enviar opinión"}
                </button>
                {success && (
                    <p className="public-review-success" role="status">
                        ¡Gracias por tu opinión! La revisaremos antes de publicarla.
                    </p>
                )}

                {error && (
                    <p className="public-review-error" role="alert">
                        {error}
                    </p>
                )}
            </div>
        </div>
    );
}

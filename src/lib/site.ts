export const SITE = {
	name: "On Vacation",
	title: "On Vacation — Planes de viaje y destinos de ensueño en Colombia y el mundo",
	description:
		"Reserva tu viaje con On Vacation y aprovecha nuestras ofertas semanales. Planes todo incluido a destinos nacionales e internacionales con los mejores hoteles y asesoría personalizada.",
	url: "https://on-vacation.vercel.app",
	locale: "es_CO",
	adviserUrl: import.meta.env.PUBLIC_ADVISER_URL ?? "https://w.app/MO8LbK",
	adviserPhone: import.meta.env.PUBLIC_ADVISER_PHONE ?? "315 551 2316",
}

/**
 * Enlace de WhatsApp al asesor. Con `message` genera un wa.me con el
 * texto prellenado; sin mensaje usa el enlace corto genérico.
 */
export function adviserWhatsApp(message?: string): string {
	if (!message) return SITE.adviserUrl
	const digits = SITE.adviserPhone.replace(/\D/g, "")
	const phone = digits.startsWith("57") ? digits : `57${digits}`
	return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
}

export function formatCOP(value: number): string {
	return new Intl.NumberFormat("es-CO", {
		style: "currency",
		currency: "COP",
		maximumFractionDigits: 0,
	}).format(value)
}

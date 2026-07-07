import * as contentful from "contentful"

/* ------------------------------------------------------------------ */
/* Tipos de dominio (normalizados desde Contentful)                    */
/* ------------------------------------------------------------------ */

export interface Media {
	url: string
	title: string
	width?: number
	height?: number
}

export interface Hotel {
	id: string
	name: string
	slug: string
	services: string[]
	description: string
	coverImage: Media
	hotelImage?: Media
	datasheetUrl?: string
	destinationSlug?: string
	destinationPlace?: string
}

export interface Destination {
	id: string
	place: string
	slug: string
	national: boolean
	description: string
	image: Media
	hotels: Hotel[]
}

export interface TravelPlan {
	id: string
	title: string
	slug: string
	price: number
	priceDetails: string
	duration: string
	includes: string[]
	description: string
	coverImage: Media
	featured: boolean
	destinationSlug?: string
	destinationPlace?: string
}

export interface Testimonial {
	id: string
	name: string
	message: string
	rating: number
	tripName?: string
}

/* ------------------------------------------------------------------ */
/* Cliente                                                             */
/* ------------------------------------------------------------------ */

const spaceId = import.meta.env.CONTENTFUL_SPACE_ID
const accessToken = import.meta.env.CONTENTFUL_DELIVERY_ACCESS_TOKEN

const client =
	spaceId && accessToken
		? contentful.createClient({ space: spaceId, accessToken }).withoutUnresolvableLinks
		: null

function assetToMedia(asset: any): Media {
	const file = asset?.fields?.file
	return {
		url: file?.url ? `https:${file.url}` : "",
		title: asset?.fields?.title ?? "",
		width: file?.details?.image?.width,
		height: file?.details?.image?.height,
	}
}

/* ------------------------------------------------------------------ */
/* Consultas                                                           */
/* ------------------------------------------------------------------ */

function parseHotel(entry: any, destination?: any): Hotel {
	const f = entry.fields
	const dest = destination ?? (Array.isArray(f.destination) ? f.destination[0] : f.destination)
	return {
		id: entry.sys.id,
		name: f.name,
		slug: f.slug,
		services: f.services ?? [],
		description: f.description ?? "",
		coverImage: assetToMedia(f.coverImage),
		hotelImage: f.hotelImage ? assetToMedia(f.hotelImage) : undefined,
		datasheetUrl: f.datasheet?.fields?.file?.url ? `https:${f.datasheet.fields.file.url}` : undefined,
		destinationSlug: dest?.fields?.slug,
		destinationPlace: dest?.fields?.place,
	}
}

function parseDestination(entry: any): Destination {
	const f = entry.fields
	return {
		id: entry.sys.id,
		place: f.place,
		slug: f.slug,
		national: Boolean(f.national),
		description: f.description ?? "",
		image: assetToMedia(f.image),
		hotels: (f.hotels ?? []).filter(Boolean).map((h: any) => parseHotel(h, entry)),
	}
}

function parsePlan(entry: any): TravelPlan {
	const f = entry.fields
	return {
		id: entry.sys.id,
		title: f.title,
		slug: f.slug,
		price: f.price ?? 0,
		priceDetails: f.priceDetails ?? "por persona",
		duration: f.duration ?? "",
		includes: f.includes ?? [],
		description: f.description ?? "",
		coverImage: assetToMedia(f.coverImage),
		featured: Boolean(f.featured),
		destinationSlug: f.destination?.fields?.slug,
		destinationPlace: f.destination?.fields?.place,
	}
}

function parseTestimonial(entry: any): Testimonial {
	const f = entry.fields
	return {
		id: entry.sys.id,
		name: f.name,
		message: f.message ?? "",
		rating: Math.min(5, Math.max(1, f.rating ?? 5)),
		tripName: f.tripName,
	}
}

export async function getDestinations(): Promise<Destination[]> {
	if (!client) return sampleDestinations
	const res = await client.getEntries({ content_type: "destination", include: 2 })
	return res.items.map(parseDestination)
}

export async function getHotels(): Promise<Hotel[]> {
	const destinations = await getDestinations()
	const bySlug = new Map<string, Hotel>()
	for (const d of destinations) {
		for (const h of d.hotels) {
			if (!bySlug.has(h.slug)) {
				bySlug.set(h.slug, { ...h, destinationSlug: d.slug, destinationPlace: d.place })
			}
		}
	}
	return [...bySlug.values()]
}

export async function getTravelPlans(): Promise<TravelPlan[]> {
	if (!client) return samplePlans
	try {
		const res = await client.getEntries({ content_type: "travelPlan", include: 2 })
		return res.items.map(parsePlan)
	} catch {
		// El content type aún no existe en el espacio
		return []
	}
}

export async function getTestimonials(): Promise<Testimonial[]> {
	if (!client) return sampleTestimonials
	try {
		const res = await client.getEntries({ content_type: "testimonial" })
		return res.items.map(parseTestimonial)
	} catch {
		return []
	}
}

/* ------------------------------------------------------------------ */
/* Imágenes de Contentful: transformación on-the-fly                   */
/* ------------------------------------------------------------------ */

export function ctfImage(url: string, width: number, quality = 75): string {
	if (!url) return ""
	if (!url.includes("ctfassets.net")) return url
	return `${url}?w=${width}&q=${quality}&fm=webp`
}

export function ctfSrcSet(url: string, widths: number[] = [480, 768, 1080, 1600]): string {
	if (!url || !url.includes("ctfassets.net")) return ""
	return widths.map(w => `${ctfImage(url, w)} ${w}w`).join(", ")
}

/* ------------------------------------------------------------------ */
/* Datos de muestra (solo cuando faltan credenciales de Contentful)    */
/* ------------------------------------------------------------------ */

const u = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1600&q=75`

const sampleHotels: Hotel[] = [
	{
		id: "h1",
		name: "Hotel Caribbean Paradise",
		slug: "caribbean-paradise",
		services: ["Todo incluido", "Piscina infinita", "Frente al mar", "Wifi gratis"],
		description:
			"Un resort de lujo frente al **mar de los siete colores**, con habitaciones amplias, gastronomía caribeña y atención de primera clase.\n\nDisfruta de sus piscinas, bares en la playa y actividades para toda la familia.",
		coverImage: { url: u("photo-1520250497591-112f2f40a3f4"), title: "Piscina del hotel frente al mar" },
		hotelImage: { url: u("photo-1571003123894-1f0594d2b5d9"), title: "Habitación con vista al mar" },
		destinationSlug: "san-andres",
		destinationPlace: "San Andrés",
	},
	{
		id: "h2",
		name: "Ecolodge Selva Viva",
		slug: "selva-viva",
		services: ["Desayuno incluido", "Tours guiados", "Avistamiento de fauna"],
		description:
			"Cabañas ecológicas en medio de la selva amazónica. Vive la naturaleza sin renunciar a la comodidad.",
		coverImage: { url: u("photo-1587061949409-02df41d5e562"), title: "Cabaña ecológica en la selva" },
		destinationSlug: "amazonas",
		destinationPlace: "Amazonas",
	},
	{
		id: "h3",
		name: "Hotel Desierto y Mar",
		slug: "desierto-y-mar",
		services: ["Pensión completa", "Rancherías wayuu", "Tours al Cabo de la Vela"],
		description:
			"Hospedaje auténtico en La Guajira, donde el desierto se encuentra con el mar Caribe.",
		coverImage: { url: u("photo-1509233725247-49e657c54213"), title: "Atardecer en la playa desértica" },
		destinationSlug: "guajira",
		destinationPlace: "La Guajira",
	},
]

const sampleDestinations: Destination[] = [
	{
		id: "d1",
		place: "San Andrés",
		slug: "san-andres",
		national: true,
		description:
			"La isla del **mar de los siete colores**. Aguas turquesas, arenas blancas y la cálida brisa caribeña crean un paraíso perfecto para descansar.\n\n## Qué hacer\n\n- Snorkel en el acuario natural\n- Recorrido por Johnny Cay\n- Atardeceres en la zona oeste",
		image: { url: u("photo-1507525428034-b723cf961d3e"), title: "Mar de los siete colores en San Andrés" },
		hotels: [sampleHotels[0]],
	},
	{
		id: "d2",
		place: "Amazonas",
		slug: "amazonas",
		national: true,
		description:
			"Prepárate para una aventura llena de emociones en la **selva más grande de América Latina**. Conoce comunidades indígenas, navega el río Amazonas y duerme arrullado por la selva.",
		image: { url: u("photo-1448375240586-882707db888b"), title: "Río Amazonas atravesando la selva" },
		hotels: [sampleHotels[1]],
	},
	{
		id: "d3",
		place: "La Guajira",
		slug: "guajira",
		national: true,
		description:
			"Descubre la magia de este oasis donde el desierto se funde con el mar. Cultura wayuu, dunas de Taroa y los flamencos rosados te esperan.",
		image: { url: u("photo-1509233725247-49e657c54213"), title: "Dunas del desierto de La Guajira junto al mar" },
		hotels: [sampleHotels[2]],
	},
]

const samplePlans: TravelPlan[] = [
	{
		id: "p1",
		title: "San Andrés todo incluido",
		slug: "san-andres-todo-incluido",
		price: 188000,
		priceDetails: "por noche por persona",
		duration: "4 días / 3 noches",
		includes: ["Tiquetes ida y vuelta", "Desayuno, almuerzo y cena", "Traslados aeropuerto - hotel", "Seguro de viaje"],
		description:
			"Vive el Caribe colombiano con nuestro plan estrella: vuelos, hospedaje en el hotel **Caribbean Paradise** y alimentación completa.",
		coverImage: { url: u("photo-1544551763-46a013bb70d5"), title: "Playa de San Andrés" },
		featured: true,
		destinationSlug: "san-andres",
		destinationPlace: "San Andrés",
	},
	{
		id: "p2",
		title: "Aventura en el Amazonas",
		slug: "aventura-amazonas",
		price: 170000,
		priceDetails: "por noche por persona",
		duration: "5 días / 4 noches",
		includes: ["Alimentación completa", "Tours guiados por la selva", "Visita a comunidades indígenas"],
		description:
			"Explora el pulmón del mundo con guías locales expertos. Una experiencia que te cambiará la vida.",
		coverImage: { url: u("photo-1448375240586-882707db888b"), title: "Selva amazónica" },
		featured: true,
		destinationSlug: "amazonas",
		destinationPlace: "Amazonas",
	},
	{
		id: "p3",
		title: "Escapada a La Guajira",
		slug: "escapada-guajira",
		price: 160000,
		priceDetails: "por noche por persona",
		duration: "3 días / 2 noches",
		includes: ["Desayuno, almuerzo y cena", "Tour al Cabo de la Vela", "Hospedaje en ranchería"],
		description:
			"Descubre la magia del desierto guajiro desde $160.000 por noche con alimentación incluida.",
		coverImage: { url: u("photo-1509233725247-49e657c54213"), title: "Desierto de La Guajira" },
		featured: true,
		destinationSlug: "guajira",
		destinationPlace: "La Guajira",
	},
]

const sampleTestimonials: Testimonial[] = [
	{
		id: "t1",
		name: "María Fernanda López",
		message: "El viaje a San Andrés fue un sueño. Todo salió perfecto, desde los vuelos hasta el hotel. ¡Gracias por la atención!",
		rating: 5,
		tripName: "San Andrés todo incluido",
	},
	{
		id: "t2",
		name: "Carlos Andrés Gómez",
		message: "Excelente asesoría, me ayudaron a encontrar el plan perfecto para mi familia. El Amazonas es imperdible.",
		rating: 5,
		tripName: "Aventura en el Amazonas",
	},
	{
		id: "t3",
		name: "Laura Restrepo",
		message: "La Guajira me robó el corazón. La atención del asesor fue rápida y clara, todo por WhatsApp sin complicaciones.",
		rating: 5,
		tripName: "Escapada a La Guajira",
	},
]

export type Lang = 'es' | 'en';
type Text = Record<Lang, string>;

export interface Shot {
	src: string;
	/** Color de la barra de estado, para capturas web que no la traen */
	bar?: string;
	/** Barra clara: el texto de la hora va en oscuro */
	light?: boolean;
}

export interface Project {
	id: string;
	/** Nombre corto, impreso en el panel del inicio */
	short: Text;
	name: string;
	kind: Text;
	line: Text;
	/** Qué hizo Adrián en el proyecto */
	did: Record<Lang, string[]>;
	period: Text;
	/** Color del cable */
	color: string;
	/** Conectores por los que pasa el cable, de la interfaz a la base de datos */
	chain: string[];
	/** Pantallas de la laptop (16:10) y del celular (390:844) */
	desktops: Shot[];
	phones: Shot[];
	url?: string;
	cta?: Text;
	layout: 'pair' | 'flank' | 'trio';
}

const shots = (...names: string[]): Shot[] => names.map((n) => ({ src: `/shots/${n}.webp` }));

/** El orden es el de la página y el de los cables: el primero queda más cerca del contenido. */
export const projects: Project[] = [
	{
		id: 'la-mejor-opcion',
		short: { es: 'La Mejor Opción', en: 'La Mejor Opción' },
		name: 'La Mejor Opción',
		kind: {
			es: 'Plataforma de compras para restaurantes',
			en: 'Purchasing platform for restaurants'
		},
		line: {
			es: 'El equipo arma el pedido, el dueño lo aprueba y ambos lo siguen en tiempo real.',
			en: 'Staff place the order, the owner approves it and both track it in real time.'
		},
		did: {
			es: [
				'Diseñé y programé la tienda, el panel interno y la página pública.',
				'Construí la API y la base de datos: pedidos, inventario, mermas, gastos, nómina y finanzas.',
				'Agregué avisos en tiempo real y reportes en Excel y PDF.',
				'La publico, la monitoreo y le sigo dando mantenimiento.'
			],
			en: [
				'I designed and built the store, the internal panel and the public site.',
				'I built the API and the database: orders, inventory, waste, expenses, payroll and finance.',
				'I added real-time alerts and Excel and PDF reports.',
				'I deploy it, monitor it and keep maintaining it.'
			]
		},
		period: { es: '2025 a hoy', en: '2025 to today' },
		color: '#f2b518',
		chain: ['SvelteKit', 'WebSocket', 'Go', 'PostgreSQL + S3'],
		desktops: shots('lmo', 'lmo-3', 'lmo-2'),
		phones: shots('lmo-app-1', 'lmo-app-2', 'lmo-app-3'),
		url: 'https://lamejoropcion.com.mx',
		layout: 'pair'
	},
	{
		id: 'integra-magnetismo',
		short: { es: 'Integra', en: 'Integra' },
		name: 'Integra Magnetismo',
		kind: { es: 'Web y app para terapeutas', en: 'Website and app for therapists' },
		line: {
			es: 'Un catálogo ilustrado de biomagnetismo, el historial de cada paciente y una comunidad, en la web y en el celular.',
			en: 'An illustrated biomagnetism catalogue, patient records and a community, on the web and on the phone.'
		},
		did: {
			es: [
				'Programé la web y la app nativa para Android y iPhone.',
				'Construí la API y pasé el catálogo de los libros a una base de datos con buscador.',
				'Conecté los pagos en línea y las suscripciones de las tiendas de apps.',
				'Hice el acceso con Google y Apple, la comunidad y el directorio.'
			],
			en: [
				'I built the website and the native app for Android and iPhone.',
				'I built the API and turned the source books into a searchable database.',
				'I connected online payments and app store subscriptions.',
				'I built Google and Apple sign-in, the community and the directory.'
			]
		},
		period: { es: '2026 a hoy', en: '2026 to today' },
		color: '#7956d8',
		chain: ['React Native', 'SvelteKit', 'Go + Stripe', 'PostgreSQL'],
		desktops: shots('imanes', 'imanes-2'),
		phones: [
			{ src: '/shots/imanes-app.webp' },
			{ src: '/shots/imanes-m.webp', bar: '#f4f2e6', light: true }
		],
		url: 'https://integramagnetismo.com',
		layout: 'pair'
	},
	{
		id: 'pedinche',
		short: { es: 'Pedinche', en: 'Pedinche' },
		name: 'Pedinche',
		kind: { es: 'Restaurante mexicano en Mérida', en: 'Mexican restaurant in Mérida' },
		line: {
			es: 'Un sitio con el carácter del lugar, para ver el menú y reservar mesa.',
			en: "A website with the restaurant's character, for reading the menu and booking a table."
		},
		did: {
			es: [
				'Programé el sitio completo con la identidad del restaurante.',
				'Integré el menú y el sistema de reservaciones.',
				'Construí aparte un sistema de encuestas con su propio panel y base de datos.'
			],
			en: [
				"I built the whole website around the restaurant's identity.",
				'I integrated the menu and the booking system.',
				'I also built a separate survey system with its own admin panel and database.'
			]
		},
		period: { es: '2025 a 2026', en: '2025 to 2026' },
		color: '#ed5729',
		chain: ['SvelteKit', 'Drizzle', 'PostgreSQL', 'Docker'],
		desktops: shots('pedinche', 'pedinche-3', 'pedinche-2'),
		phones: [
			{ src: '/shots/pedinche-m.webp', bar: '#1a5c35' },
			{ src: '/shots/pedinche-m2.webp', bar: '#1a5c35' }
		],
		url: 'https://pedinche.com.mx',
		layout: 'flank'
	},
	{
		id: 'vive',
		short: { es: 'ViVe', en: 'ViVe' },
		name: 'ViVe',
		kind: {
			es: 'Participación ciudadana, para CentroGeo',
			en: 'Citizen participation, for CentroGeo'
		},
		line: {
			es: 'Una app para registrar flora y situaciones de riesgo con fotos ubicadas en el mapa.',
			en: 'An app to record plants and hazards with photos placed on a map.'
		},
		did: {
			es: [
				'Programé la app completa en Flutter.',
				'Construí la API en Go que recibe las fotos y su ubicación.',
				'Hice los avatares, los torneos y el mapa de acciones.',
				'La publiqué en la nube y escribí su manual técnico.'
			],
			en: [
				'I built the entire app in Flutter.',
				'I built the Go API that receives the photos and their location.',
				'I built the avatars, the tournaments and the map of actions.',
				'I deployed it to the cloud and wrote its technical manual.'
			]
		},
		period: { es: 'Enero a junio de 2025', en: 'January to June 2025' },
		color: '#168958',
		chain: ['Flutter', 'Go', 'PostgreSQL', 'Traefik'],
		desktops: shots('vive-mapa'),
		phones: [
			{ src: '/shots/vive-7.webp', bar: '#1b4031' },
			{ src: '/shots/vive-5.webp', bar: '#9fd6ea', light: true },
			{ src: '/shots/vive-4.webp', bar: '#8b9ca1', light: true },
			{ src: '/shots/vive-1.webp', bar: '#1a3a2d' },
			{ src: '/shots/vive-3.webp', bar: '#9fd6ea', light: true }
		],
		layout: 'trio'
	},
	{
		id: 'descodificando',
		short: { es: 'Diccionario', en: 'Dictionary' },
		name: 'Descodificando Mi Cuerpo',
		kind: { es: 'Diccionario bioemocional', en: 'Bioemotional dictionary' },
		line: {
			es: 'Un diccionario para buscar, leer y guardar fichas desde cualquier dispositivo.',
			en: 'A dictionary to search, read and save entries from any device.'
		},
		did: {
			es: [
				'Programé la primera versión como app en Flutter.',
				'La reconstruí para la web con API y base de datos propias.',
				'Hice el buscador, las cuentas y los favoritos.'
			],
			en: [
				'I built the first version as a Flutter app.',
				'I rebuilt it for the web with its own API and database.',
				'I built the search, the accounts and the favourites.'
			]
		},
		period: { es: '2025 a 2026', en: '2025 to 2026' },
		color: '#da4276',
		chain: ['SvelteKit', 'Go', 'PostgreSQL'],
		desktops: shots('dic', 'dic-2', 'dic-3'),
		phones: [
			{ src: '/shots/dic-m2.webp', bar: '#fbf9f2', light: true },
			{ src: '/shots/dic-m.webp', bar: '#f4f1e6', light: true }
		],
		url: 'https://diccionario.integra-expansion.com',
		layout: 'pair'
	},
	{
		id: 'codescanner',
		short: { es: 'CodeScanner', en: 'CodeScanner' },
		name: 'CodeScanner',
		kind: { es: 'Tu celular como lector de códigos', en: 'Your phone as a code scanner' },
		line: {
			es: 'Abre una sala en tu computadora y escanea con el celular. Los códigos llegan directo al navegador.',
			en: 'Open a room on your computer and scan with your phone. The codes land right in the browser.'
		},
		did: {
			es: [
				'Programé la web y el escáner que corre en el celular.',
				'Hice la extensión de Chrome que recibe los códigos.'
			],
			en: [
				'I built the website and the scanner that runs on the phone.',
				'I built the Chrome extension that receives the codes.'
			]
		},
		period: { es: '2026', en: '2026' },
		color: '#2475e8',
		chain: ['SvelteKit', 'Chrome'],
		desktops: shots('scan'),
		phones: [{ src: '/shots/scan-app.webp', bar: '#020618' }],
		url: 'https://scan.avenita.dev/',
		cta: { es: 'Abrir CodeScanner', en: 'Open CodeScanner' },
		layout: 'pair'
	}
];

export const ui = {
	es: {
		title: 'Adrián Vázquez Nieto, desarrollador full-stack y móvil',
		description:
			'Ingeniero en sistemas en Mérida, Yucatán. Diseño, programo y publico plataformas web y apps completas.',
		skip: 'Saltar al contenido',
		nav: { work: 'Proyectos', about: 'Sobre mí', contact: 'Contacto' },
		lightsOff: 'Apagar la luz',
		lightsOn: 'Prender la luz',
		h1a: 'De la base de datos a tu celular.',
		h1b: 'Yo me encargo.',
		support:
			'Soy Adrián Vázquez Nieto, ingeniero en sistemas en Mérida, Yucatán. Me cuentas cómo trabaja tu negocio y yo diseño, programo y publico el sistema que le hace falta.',
		write: 'Escríbeme',
		input: 'Entrada',
		next: 'Siguiente',
		pause: 'Pausar',
		resume: 'Reanudar',
		see: 'Ver proyecto',
		visit: 'Visitar sitio',
		scratch: 'Construido desde cero',
		did: 'Lo que hice',
		screens: 'Pantallas de',
		shotOf: 'Pantalla de',
		phoneOf: 'Versión móvil de',
		alsoTitle: 'También hice',
		also: [
			{
				name: 'SimpleProjector',
				text: 'App de escritorio de código abierto para proyectar imágenes, PDF y video. Electron y React.',
				url: 'https://github.com/AvenitaDev/SimpleProjector'
			},
			{
				name: 'Integra Expansión',
				text: 'El sitio que reúne el diccionario y la herramienta para terapeutas.',
				url: 'https://integra-expansion.com'
			},
			{
				name: 'SisteMéxico',
				text: 'En 2024 trabajé en su backend con Go y rediseñé dos apps de Android. Reduje el tiempo de arranque un 30 %.',
				url: ''
			}
		],
		aboutTitle: 'Me gusta saber qué hay detrás de la pared.',
		about: [
			'Soy ingeniero en sistemas y desarrollador independiente. He construido plataformas para un proveedor de restaurantes, terapeutas, un restaurante de barrio y un centro público de investigación.',
			'Tomo el proyecto completo: entiendo cómo opera el negocio, diseño la interfaz, programo la web, la app y la API, y después lo publico y lo mantengo. Tratas con una sola persona que conoce todas las piezas.',
			'Aprendo por mi cuenta, uso Linux y administro mis propios servidores, incluidos los que compilan y publican mis proyectos.'
		],
		photoAlt: 'Retrato de Adrián Vázquez Nieto',
		contactTitle: '¿Qué quieres construir?',
		contactText: 'Cuéntame qué necesitas y qué tienes hasta ahora.',
		contactButton: 'Cuéntame tu proyecto',
		copy: 'Copiar correo',
		copied: 'Correo copiado',
		copyFail: 'No se pudo copiar. Selecciona el correo.'
	},
	en: {
		title: 'Adrián Vázquez Nieto, full-stack and mobile developer',
		description:
			'Systems engineer in Mérida, Mexico. I design, build and deploy complete web platforms and apps.',
		skip: 'Skip to content',
		nav: { work: 'Projects', about: 'About', contact: 'Contact' },
		lightsOff: 'Turn the lights off',
		lightsOn: 'Turn the lights on',
		h1a: 'From the database to your phone.',
		h1b: 'I build it all.',
		support:
			"I'm Adrián Vázquez Nieto, a systems engineer in Mérida, Mexico. You tell me how your business works, and I design, build and deploy the system it needs.",
		write: 'Write to me',
		input: 'Input',
		next: 'Next',
		pause: 'Pause',
		resume: 'Resume',
		see: 'See project',
		visit: 'Visit site',
		scratch: 'Built from scratch',
		did: 'What I did',
		screens: 'Screens of',
		shotOf: 'Screenshot of',
		phoneOf: 'Mobile version of',
		alsoTitle: 'I also built',
		also: [
			{
				name: 'SimpleProjector',
				text: 'An open-source desktop app for projecting images, PDFs and video. Electron and React.',
				url: 'https://github.com/AvenitaDev/SimpleProjector'
			},
			{
				name: 'Integra Expansión',
				text: 'The website that brings together the dictionary and the tool for therapists.',
				url: 'https://integra-expansion.com'
			},
			{
				name: 'SisteMéxico',
				text: 'In 2024 I worked on their Go backend and redesigned two Android apps. I cut startup time by 30%.',
				url: ''
			}
		],
		aboutTitle: "I like knowing what's behind the wall.",
		about: [
			"I'm a systems engineer and freelance developer. I've built platforms for a restaurant supplier, therapists, a neighbourhood restaurant and a public research centre.",
			'I take on the whole project: I learn how the business runs, design the interface, build the website, the app and the API, then deploy and maintain it. You deal with one person who knows every piece.',
			"I'm self-taught beyond my degree, I use Linux and I manage my own servers, including the ones that build and publish my projects."
		],
		photoAlt: 'Portrait of Adrián Vázquez Nieto',
		contactTitle: 'What do you want to build?',
		contactText: 'Tell me what you need and what you have so far.',
		contactButton: 'Tell me about your project',
		copy: 'Copy email',
		copied: 'Email copied',
		copyFail: 'Could not copy. Select the email instead.'
	}
} as const;

export const contact = {
	email: 'avn2000inc@gmail.com',
	linkedin: 'https://linkedin.com/in/adrián-vázquez-nieto-2538ab322',
	github: 'https://github.com/AvenitaDev'
};

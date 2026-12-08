// Leven in de tuin met GSAP
// Progressive enhancement: zonder JavaScript (of zonder GSAP) staat alles er ook gewoon.
// Planten groeien omhoog als je ze ziet, wiegen in de wind en er vallen blaadjes.

const plants = document.querySelectorAll('.garden li[style], main > header[style]')
const leafCount = document.querySelector('.garden') ? 14 : 6
// de kleur komt uit de CSS: op de tuin alle semesters, op een sprintpagina alleen dat semester
const leafHues = [...document.querySelectorAll('main, .garden')].map((element) => getComputedStyle(element).getPropertyValue('--hue').trim())
// een blad met een steeltje en nerven (viewBox 0 0 24 24)
const leafShape = 'M12 2C6 7 5 14 12 20C19 14 18 7 12 2Z'
const leafVeins = 'M12 5V23M12 10L9.5 8M12 13L14.5 11M12 16L9.5 14'

// view transition: de naam van de sprint waar je op klikt schuift naar de kop van de sprintpagina
// (pageswap is nog niet in elke browser, dan gebeurt er gewoon niks)
window.addEventListener('pageswap', (event) => {
	const sprintName = event.viewTransition && event.activation && findSprintName(event.activation.entry.url)

	if (sprintName) sprintName.style.viewTransitionName = 'sprint-title'
})

if (window.gsap) {
	const motion = gsap.matchMedia()

	// alleen bewegen als iemand niet om minder beweging heeft gevraagd
	motion.add('(prefers-reduced-motion: no-preference)', () => {
		growWhenVisible()
		swayInTheWind()

		return dropLeaves()
	})
}

function findSprintName(url) {
	const link = [...document.querySelectorAll('.garden a')].find(({ href }) => href === url)

	return link && link.querySelector('strong')
}

// --grow gaat van 0 naar 1, in de CSS is dat scale op de plant
function growWhenVisible() {
	const observer = new IntersectionObserver((entries) => {
		entries
			.filter((entry) => entry.isIntersecting)
			.forEach(({ target }, index) => {
				gsap.to(target, {
					'--grow': 1,
					duration: 1.6,
					delay: index * 0.08,
					ease: 'elastic.out(1, 0.5)',
				})
				observer.unobserve(target)
			})
	}, { threshold: 0.4 })

	gsap.set(plants, { '--grow': 0 })
	plants.forEach((plant) => observer.observe(plant))
}

// elke plant wiegt in zijn eigen tempo, zodat het niet robotachtig is
function swayInTheWind() {
	plants.forEach((plant) => {
		gsap.fromTo(plant, { '--sway': '-3deg' }, {
			'--sway': '3deg',
			duration: gsap.utils.random(1.8, 3.2),
			delay: gsap.utils.random(0, 2),
			ease: 'sine.inOut',
			repeat: -1,
			yoyo: true,
		})
	})
}

function dropLeaves() {
	const leaves = Array.from({ length: leafCount }, () => {
		const leaf = document.createElementNS('http://www.w3.org/2000/svg', 'svg')

		leaf.setAttribute('viewBox', '0 0 24 24')
		leaf.style.setProperty('--hue', gsap.utils.random(leafHues))
		leaf.innerHTML = `<path d="${leafShape}"/><path d="${leafVeins}"/>`
		document.body.append(leaf)
		fall(leaf, true)

		return leaf
	})

	// opruimen als iemand halverwege toch minder beweging wil
	return () => leaves.forEach((leaf) => leaf.remove())
}

// een blad valt, dwarrelt heen en weer en kantelt. Beneden begint hij weer bovenaan.
function fall(leaf, firstTime) {
	const size = gsap.utils.random(14, 32)
	const top = -40
	const bottom = window.innerHeight + 40
	const start = firstTime ? gsap.utils.random(top, bottom) : top
	// grote blaadjes lijken dichterbij: die vallen sneller en zijn minder doorzichtig
	const duration = gsap.utils.mapRange(14, 32, 18, 9, size) * (bottom - start) / (bottom - top)

	gsap.killTweensOf(leaf)
	gsap.set(leaf, {
		width: size,
		height: size,
		opacity: gsap.utils.mapRange(14, 32, 0.45, 0.9, size),
		x: gsap.utils.random(0, window.innerWidth),
		y: start,
		rotation: gsap.utils.random(0, 360),
		transformPerspective: 500,
	})

	gsap.to(leaf, {
		y: bottom,
		duration,
		ease: 'none',
		onComplete: () => fall(leaf, false),
	})

	// heen en weer dwarrelen
	gsap.to(leaf, {
		x: `+=${gsap.utils.random(30, 80) * gsap.utils.random([-1, 1])}`,
		duration: gsap.utils.random(1.5, 2.8),
		ease: 'sine.inOut',
		yoyo: true,
		repeat: -1,
	})

	// kantelen en omdraaien, zoals een echt blad in de wind
	gsap.to(leaf, {
		rotationX: gsap.utils.random(-70, 70),
		rotationY: gsap.utils.random(-180, 180),
		rotation: `+=${gsap.utils.random(-60, 60)}`,
		duration: gsap.utils.random(2, 4),
		ease: 'sine.inOut',
		yoyo: true,
		repeat: -1,
	})
}

// Licht / donker onthouden tussen pagina's
// Dit script staat bovenin de <head> (zonder defer), zodat de pagina niet eerst in het verkeerde thema flitst.
// Progressive enhancement: zonder JavaScript werkt de knop ook, maar dan alleen op de pagina waar je bent.

const savedTheme = localStorage.getItem('theme')

if (savedTheme) document.documentElement.style.colorScheme = savedTheme

document.addEventListener('DOMContentLoaded', () => {
	const choices = document.querySelectorAll('input[name="theme"]')

	choices.forEach((choice) => {
		choice.checked = choice.value === (savedTheme || 'light dark')
		choice.addEventListener('change', () => saveTheme(choice.value))
	})
})

function saveTheme(theme) {
	localStorage.setItem('theme', theme)
	document.documentElement.style.colorScheme = theme
}

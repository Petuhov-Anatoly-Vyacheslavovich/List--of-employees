// Данные сотрудников (хранятся в localStorage)
let employees = JSON.parse(localStorage.getItem('employees')) || []

// Элементы DOM
const btnAdd = document.getElementById('btnAdd')
const modal = document.getElementById('modal')
const modalClose = document.getElementById('modalClose')
const btnCancel = document.getElementById('btnCancel')
const employeeForm = document.getElementById('employeeForm')
const searchInput = document.getElementById('searchInput')
const employeesList = document.getElementById('employeesList')
const btnKeyboard = document.getElementById('btnKeyboard')
const virtualKeyboard = document.getElementById('virtualKeyboard')
const keyboardClose = document.getElementById('keyboardClose')

// Состояние виртуальной клавиатуры
let isShiftPressed = false
let isNumbersMode = false
let activeInput = null

// Маппинг букв на цифры и спецсимволы
const lettersToNumbers = {
	а: '1',
	б: '2',
	в: '3',
	г: '4',
	д: '5',
	е: '6',
	ё: '7',
	ж: '8',
	з: '9',
	и: '0',
	й: '!',
	к: '@',
	л: '#',
	м: '$',
	н: '%',
	о: '^',
	п: '&',
	р: '*',
	с: '(',
	т: ')',
	у: '-',
	ф: '+',
	х: '=',
	ц: '[',
	ч: ']',
	ш: '{',
	щ: '}',
	ъ: '|',
	ы: '\\',
	ь: ':',
	э: ';',
	ю: '<',
	я: '>',
}

// Социальные сети с иконками
const socialNetworks = {
	vk: { icon: 'fab fa-vk', name: 'ВКонтакте' },
	telegram: { icon: 'fab fa-telegram', name: 'Telegram' },
	whatsapp: { icon: 'fab fa-whatsapp', name: 'WhatsApp' },
	instagram: { icon: 'fab fa-instagram', name: 'Instagram' },
	facebook: { icon: 'fab fa-facebook', name: 'Facebook' },
	ok: { icon: 'fab fa-odnoklassniki', name: 'Одноклассники' },
	twitter: { icon: 'fab fa-twitter', name: 'Twitter' },
}

// Инициализация
document.addEventListener('DOMContentLoaded', () => {
	renderEmployees()
	setupEventListeners()
})

// Настройка обработчиков событий
function setupEventListeners() {
	// Модальное окно
	btnAdd.addEventListener('click', openModal)
	modalClose.addEventListener('click', closeModal)
	btnCancel.addEventListener('click', closeModal)
	modal.addEventListener('click', e => {
		if (e.target === modal) closeModal()
	})

	// Форма
	employeeForm.addEventListener('submit', handleFormSubmit)

	// Поиск
	searchInput.addEventListener('input', handleSearch)
	searchInput.addEventListener('focus', () => {
		activeInput = searchInput
	})

	// Виртуальная клавиатура для полей в модальном окне
	setupModalKeyboard()

	// Виртуальная клавиатура
	btnKeyboard.addEventListener('click', toggleKeyboard)
	keyboardClose.addEventListener('click', toggleKeyboard)

	// Обработка социальных сетей
	document.querySelectorAll('.social-btn').forEach(btn => {
		btn.addEventListener('click', handleSocialButtonClick)
	})

	// Форматирование телефона
	const phoneInput = document.getElementById('phone')
	phoneInput.addEventListener('input', formatPhone)
	phoneInput.addEventListener('keydown', e => {
		if (e.key === 'Backspace' && phoneInput.value.length === 1) {
			phoneInput.value = ''
		}
	})
}

// Открытие модального окна
function openModal() {
	modal.classList.add('active')
	document.body.style.overflow = 'hidden'
	employeeForm.reset()
	document.getElementById('socialInputs').innerHTML = ''
	document.querySelectorAll('.social-btn').forEach(btn => {
		btn.classList.remove('active')
	})
}

// Закрытие модального окна
function closeModal() {
	modal.classList.remove('active')
	document.body.style.overflow = ''
	document.body.classList.remove('keyboard-is-open')
	if (virtualKeyboard.classList.contains('active')) {
		virtualKeyboard.classList.remove('active')
	}
	isNumbersMode = false
	isShiftPressed = false
	updateKeyboardDisplay()
}

// Настройка виртуальной клавиатуры для полей в модальном окне
function setupModalKeyboard() {
	const form = document.getElementById('employeeForm')
	if (form && !form.hasAttribute('data-keyboard-setup')) {
		form.setAttribute('data-keyboard-setup', 'true')
		form.addEventListener(
			'focusin',
			e => {
				if (
					e.target.matches(
						'input[type="text"], input[type="email"], input[type="tel"], input[type="number"]'
					)
				) {
					activeInput = e.target
					
					// Автоматически включаем режим цифр для телефона
					if (e.target.id === 'phone' || e.target.type === 'tel' || e.target.type === 'number') {
						if (!isNumbersMode) {
							isNumbersMode = true
							const keyNumbersBtn = document.getElementById('keyNumbers')
							if (keyNumbersBtn) {
								keyNumbersBtn.classList.add('active')
							}
							updateKeyboardDisplay()
						}
					} else {
						// Для остальных полей выключаем режим цифр
						if (isNumbersMode) {
							isNumbersMode = false
							const keyNumbersBtn = document.getElementById('keyNumbers')
							if (keyNumbersBtn) {
								keyNumbersBtn.classList.remove('active')
							}
							updateKeyboardDisplay()
						}
					}
					
					if (!virtualKeyboard.classList.contains('active')) {
						virtualKeyboard.classList.add('active')
						document.body.classList.add('keyboard-is-open')
					}
				}
			},
			true
		)
	}
}

// Обработка клика по кнопке социальной сети
function handleSocialButtonClick(e) {
	const btn = e.currentTarget
	const social = btn.dataset.social
	btn.classList.toggle('active')

	const socialInputs = document.getElementById('socialInputs')
	const existingInput = document.getElementById(`social-${social}`)

	if (btn.classList.contains('active')) {
		if (!existingInput) {
			const inputItem = document.createElement('div')
			inputItem.className = 'social-input-item'
			inputItem.innerHTML = `
                <i class="${socialNetworks[social].icon}"></i>
                <input type="text" id="social-${social}" placeholder="${socialNetworks[social].name}">
            `
			socialInputs.appendChild(inputItem)

			const newInput = document.getElementById(`social-${social}`)
			if (newInput) {
				newInput.addEventListener('focus', () => {
					activeInput = newInput
					if (!virtualKeyboard.classList.contains('active')) {
						virtualKeyboard.classList.add('active')
						document.body.classList.add('keyboard-is-open')
					}
				})
			}
		}
	} else {
		if (existingInput) {
			existingInput.closest('.social-input-item').remove()
		}
	}
}

// Форматирование телефона
function formatPhone(e) {
	let value = e.target.value.replace(/\D/g, '')

	// Определение префикса (+7 или 8)
	if (value.startsWith('8')) {
		value = '7' + value.substring(1)
	}

	if (value.startsWith('7')) {
		value = value.substring(1)
	}

	// Ограничение до 10 цифр
	if (value.length > 10) {
		value = value.substring(0, 10)
	}

	// Форматирование
	let formatted = ''
	if (value.length > 0) {
		formatted = '+7'
		if (value.length > 0) {
			formatted += ' (' + value.substring(0, 3)
		}
		if (value.length >= 4) {
			formatted += ') ' + value.substring(3, 6)
		}
		if (value.length >= 7) {
			formatted += '-' + value.substring(6, 8)
		}
		if (value.length >= 9) {
			formatted += '-' + value.substring(8, 10)
		}
	}

	e.target.value = formatted
}

// Обработка отправки формы
function handleFormSubmit(e) {
	e.preventDefault()

	const formData = {
		id: Date.now(),
		fullName: document.getElementById('fullName').value.trim(),
		phone: document.getElementById('phone').value.trim(),
		email: document.getElementById('email').value.trim(),
		socials: {},
		position: document.getElementById('position').value.trim(),
		experience: document.getElementById('experience').value || 0,
		officeNumber: document.getElementById('officeNumber').value.trim(),
		workHours: document.getElementById('workHours').value.trim(),
	}

	// Сбор социальных сетей
	document.querySelectorAll('.social-input-item input').forEach(input => {
		const social = input.id.replace('social-', '')
		if (input.value.trim()) {
			formData.socials[social] = input.value.trim()
		}
	})

	employees.push(formData)
	saveEmployees()
	renderEmployees()
	closeModal()
}

// Сохранение сотрудников в localStorage
function saveEmployees() {
	localStorage.setItem('employees', JSON.stringify(employees))
}

// Удаление сотрудника
function deleteEmployee(id) {
	const employee = employees.find(emp => emp.id === id)
	if (!employee) return

	if (
		confirm(`Вы уверены, что хотите удалить сотрудника "${employee.fullName}"?`)
	) {
		employees = employees.filter(emp => emp.id !== id)
		saveEmployees()
		renderEmployees()

		// Если был активен поиск, обновляем его
		if (searchInput.value.trim()) {
			handleSearch({ target: searchInput })
		}
	}
}

// Рендеринг списка сотрудников
function renderEmployees(filteredEmployees = null) {
	const employeesToRender = filteredEmployees || employees
	const startIndex = (currentPage - 1) * itemsPerPage
	const endIndex = startIndex + itemsPerPage
	const paginatedEmployees = employeesToRender.slice(startIndex, endIndex)

	if (paginatedEmployees.length === 0) {
		employeesList.innerHTML = `
            <div class="empty-state" style="grid-column: 1 / -1;">
                <i class="fas fa-users"></i>
                <p>Сотрудники не найдены</p>
            </div>
        `
		return
	}

	employeesList.innerHTML = paginatedEmployees
		.map(
			employee => `
        <div class="employee-card">
            <div class="employee-header">
                <div class="employee-name">${escapeHtml(
									employee.fullName
								)}</div>
                <button class="btn-edit" data-id="${
									employee.id
								}" title="Редактировать сотрудника">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn-delete" data-id="${
									employee.id
								}" title="Удалить сотрудника">
                    <i class="fas fa-trash-alt"></i>
                </button>
            </div>
            <div class="employee-info">
                ${
									employee.position
										? `
                    <div class="employee-info-item">
                        <i class="fas fa-briefcase"></i>
                        <span>${escapeHtml(employee.position)}</span>
                    </div>
                `
										: ''
								}
                ${
									employee.phone
										? `
                    <div class="employee-info-item">
                        <i class="fas fa-phone"></i>
                        <span>${escapeHtml(employee.phone)}</span>
                    </div>
                `
										: ''
								}
                ${
									employee.email
										? `
                    <div class="employee-info-item">
                        <i class="fas fa-envelope"></i>
                        <span>${escapeHtml(employee.email)}</span>
                    </div>
                `
										: ''
								}
                ${
									employee.experience
										? `
                    <div class="employee-info-item">
                        <i class="fas fa-calendar-alt"></i>
                        <span>Стаж: ${employee.experience} ${getExperienceWord(
												employee.experience
										  )}</span>
                    </div>
                `
										: ''
								}
                ${
									employee.officeNumber
										? `
                    <div class="employee-info-item">
                        <i class="fas fa-door-open"></i>
                        <span>Кабинет: ${escapeHtml(
													employee.officeNumber
												)}</span>
                    </div>
                `
										: ''
								}
                ${
									employee.workHours
										? `
                    <div class="employee-info-item">
                        <i class="fas fa-clock"></i>
                        <span>${escapeHtml(employee.workHours)}</span>
                    </div>
                `
										: ''
								}
                ${
									Object.keys(employee.socials || {}).length > 0
										? `
                    <div class="employee-contacts">
                        ${Object.entries(employee.socials)
													.map(
														([social, link]) => `
                            <a href="${link}" target="_blank" class="social-icon" title="${
															socialNetworks[social]?.name || social
														}">
                                <i class="${
																	socialNetworks[social]?.icon || 'fas fa-link'
																}"></i>
                            </a>
                        `
													)
													.join('')}
                    </div>
                `
										: ''
								}
            </div>
        </div>
    `
		)
		.join('')

	// Обновим кнопки навигации
	updatePaginationButtons()

	// Добавляем обработчики для кнопок редактирования
	document.querySelectorAll('.btn-edit').forEach(btn => {
		btn.addEventListener('click', e => {
			e.stopPropagation()
			const id = parseInt(btn.dataset.id)
			editEmployee(id)
		})
	})

	// Добавляем обработчики для кнопок удаления
	document.querySelectorAll('.btn-delete').forEach(btn => {
		btn.addEventListener('click', e => {
			e.stopPropagation()
			const id = parseInt(btn.dataset.id)
			deleteEmployee(id)
		})
	})
}

// Получение правильного склонения для слова "лет"
function getExperienceWord(years) {
	const num = parseFloat(years)
	const lastDigit = num % 10
	const lastTwoDigits = num % 100

	if (lastTwoDigits >= 11 && lastTwoDigits <= 14) {
		return 'лет'
	}
	if (lastDigit === 1) {
		return 'год'
	}
	if (lastDigit >= 2 && lastDigit <= 4) {
		return 'года'
	}
	return 'лет'
}

// Экранирование HTML
function escapeHtml(text) {
	const div = document.createElement('div')
	div.textContent = text
	return div.innerHTML
}

// Поиск по ФИО и телефону
function handleSearch(e) {
	const query = e.target.value.toLowerCase().trim()

	if (!query) {
		renderEmployees()
		return
	}

	// Убираем все нецифровые символы для поиска по телефону
	const phoneQuery = query.replace(/\D/g, '')

	const filtered = employees.filter(employee => {
		// Поиск по ФИО
		const nameMatch =
			employee.fullName && employee.fullName.toLowerCase().includes(query)

		// Поиск по телефону (только если есть цифры в запросе)
		let phoneMatch = false
		if (phoneQuery && employee.phone) {
			const employeePhone = employee.phone.replace(/\D/g, '')
			phoneMatch = employeePhone.includes(phoneQuery)
		}

		return nameMatch || phoneMatch
	})

	renderEmployees(filtered)
}

// Переключение виртуальной клавиатуры
function toggleKeyboard() {
	virtualKeyboard.classList.toggle('active')
	if (virtualKeyboard.classList.contains('active')) {
		document.body.classList.add('keyboard-is-open')
		activeInput = searchInput
		searchInput.focus()
	} else {
		document.body.classList.remove('keyboard-is-open')
	}
}

// Настройка виртуальной клавиатуры
document.querySelectorAll('.key').forEach(key => {
	key.addEventListener('click', () => {
		if (!activeInput) return

		const action = key.dataset.action
		const keyValue = key.dataset.key

		if (action === 'shift') {
			isShiftPressed = !isShiftPressed
			key.classList.toggle('active')
			updateKeyboardDisplay()
		} else if (action === 'numbers') {
			isNumbersMode = !isNumbersMode
			key.classList.toggle('active')
			updateKeyboardDisplay()
		} else if (action === 'backspace') {
			if (!activeInput) return
			activeInput.value = activeInput.value.slice(0, -1)
			const inputEvent = new Event('input', { bubbles: true, cancelable: true })
			activeInput.dispatchEvent(inputEvent)
		} else if (action === 'space') {
			insertText(' ')
		} else if (keyValue) {
			if (isNumbersMode && lettersToNumbers[keyValue]) {
				insertText(lettersToNumbers[keyValue])
			} else {
				insertText(isShiftPressed ? keyValue.toUpperCase() : keyValue)
			}
		}
	})
})

// Вставка текста в активное поле
function insertText(text) {
	if (!activeInput) return

	const start = activeInput.selectionStart || 0
	const end = activeInput.selectionEnd || 0
	const value = activeInput.value || ''

	activeInput.value = value.substring(0, start) + text + value.substring(end)
	activeInput.selectionStart = activeInput.selectionEnd = start + text.length
	activeInput.focus()

	// Диспатчим событие input для обновления поиска
	const inputEvent = new Event('input', { bubbles: true, cancelable: true })
	activeInput.dispatchEvent(inputEvent)
}

// Обновление отображения клавиш
function updateKeyboardDisplay() {
	document.querySelectorAll('.key[data-key]').forEach(key => {
		const keyValue = key.dataset.key
		if (isNumbersMode && lettersToNumbers[keyValue]) {
			key.textContent = lettersToNumbers[keyValue]
		} else if (isShiftPressed) {
			key.textContent = keyValue.toUpperCase()
		} else {
			key.textContent = keyValue
		}
	})
}

// Обработка клика вне виртуальной клавиатуры
document.addEventListener('click', e => {
	if (
		!virtualKeyboard.contains(e.target) &&
		e.target !== btnKeyboard &&
		!btnKeyboard.contains(e.target)
	) {
		if (virtualKeyboard.classList.contains('active')) {
			// Не закрываем, если клик по полю ввода
			if (e.target !== searchInput && !searchInput.contains(e.target)) {
				// Можно добавить логику закрытия при клике вне
			}
		}
	}
})

// Закрытие клавиатуры при нажатии Escape
document.addEventListener('keydown', e => {
	if (e.key === 'Escape') {
		if (virtualKeyboard.classList.contains('active')) {
			toggleKeyboard()
		}
		if (modal.classList.contains('active')) {
			closeModal()
		}
	}
})

// Открытие модального окна для редактирования сотрудника
function editEmployee(id) {
	const employee = employees.find(emp => emp.id === id)
	if (!employee) return

	openModal()

	// Предзаполняем поля формы
	document.getElementById('fullName').value = employee.fullName
	document.getElementById('phone').value = employee.phone
	document.getElementById('email').value = employee.email
	document.getElementById('position').value = employee.position
	document.getElementById('experience').value = employee.experience
	document.getElementById('officeNumber').value = employee.officeNumber
	document.getElementById('workHours').value = employee.workHours

	// Предзаполняем социальные сети
	document.getElementById('socialInputs').innerHTML = ''
	document.querySelectorAll('.social-btn').forEach(btn => {
		btn.classList.remove('active')
	})

	Object.entries(employee.socials || {}).forEach(([social, link]) => {
		const btn = document.querySelector(`.social-btn[data-social="${social}"]`)
		if (btn) {
			btn.classList.add('active')
			handleSocialButtonClick({ currentTarget: btn })
			const input = document.getElementById(`social-${social}`)
			if (input) {
				input.value = link
			}
		}
	})

	// Добавляем обработчик для сохранения изменений
	employeeForm.addEventListener('submit', e => {
		e.preventDefault()
		updateEmployee(id)
	})
}

// Обновление данных сотрудника
function updateEmployee(id) {
	const employee = employees.find(emp => emp.id === id)
	if (!employee) return

	// Обновляем данные сотрудника
	employee.fullName = document.getElementById('fullName').value.trim()
	employee.phone = document.getElementById('phone').value.trim()
	employee.email = document.getElementById('email').value.trim()
	employee.position = document.getElementById('position').value.trim()
	employee.experience = document.getElementById('experience').value || 0
	employee.officeNumber = document.getElementById('officeNumber').value.trim()
	employee.workHours = document.getElementById('workHours').value.trim()

	// Обновляем социальные сети
	employee.socials = {}
	document.querySelectorAll('.social-input-item input').forEach(input => {
		const social = input.id.replace('social-', '')
		if (input.value.trim()) {
			employee.socials[social] = input.value.trim()
		}
	})

	saveEmployees()
	renderEmployees()
	closeModal()
}

// Добавление тестовых данных при первом запуске
if (employees.length === 0) {
	employees = [
		{
			id: 1,
			fullName: 'Иванов Иван Иванович',
			phone: '+7 (999) 123-45-67',
			email: 'ivanov@example.com',
			socials: { vk: 'https://vk.com/ivanov', telegram: '@ivanov' },
			position: 'Разработчик',
			experience: 5,
			officeNumber: '101',
			workHours: '09:00 - 18:00',
		},
		{
			id: 2,
			fullName: 'Петрова Мария Сергеевна',
			phone: '+7 (888) 234-56-78',
			email: 'petrova@example.com',
			socials: { instagram: '@petrova' },
			position: 'Дизайнер',
			experience: 3,
			officeNumber: '202',
			workHours: '10:00 - 19:00',
		},
	]
	saveEmployees()
	renderEmployees()
}

// Переменные для пагинации
let currentPage = 1
const itemsPerPage = 3

// Функция для обновления состояния кнопок навигации
function updatePaginationButtons() {
	const totalPages = Math.ceil(employees.length / itemsPerPage)
	const btnPrev = document.getElementById('btnPrev')
	const btnNext = document.getElementById('btnNext')

	if (currentPage === 1) {
		btnPrev.disabled = true
	} else {
		btnPrev.disabled = false
	}

	if (currentPage === totalPages) {
		btnNext.disabled = true
	} else {
		btnNext.disabled = false
	}
}

// Обработчики событий для кнопок навигации
document.getElementById('btnPrev').addEventListener('click', () => {
	if (currentPage > 1) {
		currentPage--
		renderEmployees()
	}
})

document.getElementById('btnNext').addEventListener('click', () => {
	const totalPages = Math.ceil(employees.length / itemsPerPage)
	if (currentPage < totalPages) {
		currentPage++
		renderEmployees()
	}
})

// Инициализация пагинации при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
	renderEmployees()
	updatePaginationButtons()
})

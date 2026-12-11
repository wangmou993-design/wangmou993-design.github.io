const content_dirs = { en: 'contents/', zh: 'contents/zh/' }
const config_file = 'config.yml'
const section_names = ['home', 'news', 'publications', 'experience', 'awards']

// Language shown first: "?lang=en" or "?lang=zh" in the address, else the
// visitor's last choice, else the language of the browser.
function detectLanguage() {
    const forced = new URLSearchParams(window.location.search).get('lang')
    if (forced === 'en' || forced === 'zh') return forced

    let saved = null
    try {
        saved = window.localStorage.getItem('language')
    } catch (error) {
        console.log(error)
    }
    if (saved === 'en' || saved === 'zh') return saved

    return (navigator.language || '').toLowerCase().startsWith('zh') ? 'zh' : 'en'
}

let language = detectLanguage()
// Set before the page is drawn, so that only the right language is shown.
document.documentElement.lang = language

// Number of the latest content load; answers from older loads are dropped.
let loadCount = 0

// Picture shown by a research project until its own photos are added
const placeholder_images = {
    en: 'static/assets/img/research/placeholder.svg',
    zh: 'static/assets/img/research/placeholder-zh.svg',
}


// Research galleries. Each .project-gallery lists its images and films in data-images.
// Entries are separated by ";". An entry is a picture or film path (.mp4, .webm) followed by optional
// captions: "img/a.jpg|en:Caption|zh:说明". A caption without "en:" or "zh:"
// is shown in both languages.
function gallerySlides(gallery) {
    return (gallery.dataset.images || '')
        .split(';')
        .map(entry => entry.trim())
        .filter(entry => entry.length > 0)
        .map(entry => {
            const [src, ...captions] = entry.split('|')
            const path = src.trim()
            const slide = {
                src: path,
                placeholder: /\/placeholder(-zh)?\.svg$/.test(path),
                video: /\.(mp4|webm)(\?.*)?$/i.test(path),
                en: '', zh: '', both: '',
            }
            for (const caption of captions) {
                if (caption.trim().startsWith('en:')) slide.en = caption.trim().slice(3).trim()
                else if (caption.trim().startsWith('zh:')) slide.zh = caption.trim().slice(3).trim()
                else slide.both = caption.trim()
            }
            return slide
        })
}

function escapeHtml(text) {
    return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function captionHtml(slide) {
    if (slide.both) return `<div class="carousel-caption d-block">${escapeHtml(slide.both)}</div>`
    if (!slide.en && !slide.zh) return ''
    return `<div class="carousel-caption d-block">` +
        (slide.en ? `<span lang="en">${escapeHtml(slide.en)}</span>` : '') +
        (slide.zh ? `<span lang="zh">${escapeHtml(slide.zh)}</span>` : '') +
        `</div>`
}

// Turn each .project-gallery into a Bootstrap carousel
function buildGalleries() {
    document.querySelectorAll('.project-gallery').forEach((gallery, index) => {
        const slides = gallerySlides(gallery)
        if (slides.length === 0) return

        const id = 'gallery-' + (index + 1)
        const several = slides.length > 1
        const items = slides.map((slide, slideIndex) => {
            const alt = slide.both || slide.en || slide.zh || 'Research figure'
            // A film gets its own player instead of a still picture
            const picture = slide.video
                ? `<video src="${escapeHtml(slide.src)}" controls muted loop playsinline preload="none" aria-label="${escapeHtml(alt)}"></video>`
                : `<img src="${escapeHtml(slide.placeholder ? placeholder_images[language] : slide.src)}"${slide.placeholder ? ' data-placeholder' : ''} alt="${escapeHtml(alt)}" loading="lazy">`
            return `
            <div class="carousel-item${slideIndex === 0 ? ' active' : ''}${slide.video ? ' has-video' : ''}">
                ${picture}
                ${captionHtml(slide)}
            </div>`
        }).join('')
        const indicators = slides.map((slide, slideIndex) => `
                <button type="button" data-bs-target="#${id}" data-bs-slide-to="${slideIndex}"${slideIndex === 0 ? ' class="active" aria-current="true"' : ''} aria-label="Slide ${slideIndex + 1}"></button>`).join('')

        gallery.classList.add('carousel', 'slide')
        gallery.id = id
        gallery.innerHTML = `
            ${several ? `<div class="carousel-indicators">${indicators}</div>` : ''}
            <div class="carousel-inner">${items}</div>
            ${several ? `
            <button class="carousel-control-prev" type="button" data-bs-target="#${id}" data-bs-slide="prev">
                <span class="carousel-control-prev-icon" aria-hidden="true"></span>
                <span class="visually-hidden">Previous</span>
            </button>
            <button class="carousel-control-next" type="button" data-bs-target="#${id}" data-bs-slide="next">
                <span class="carousel-control-next-icon" aria-hidden="true"></span>
                <span class="visually-hidden">Next</span>
            </button>` : ''}`
        new bootstrap.Carousel(gallery, { interval: 5000, ride: several })

        // A carousel shows one slide at a time, so the browser would load each
        // picture only when its slide first appears. Load every picture and film
        // of a gallery as soon as the gallery comes near the screen.
        const loadPictures = () => {
            gallery.querySelectorAll('img').forEach((image) => { image.loading = 'eager' })
            gallery.querySelectorAll('video').forEach((video) => { video.preload = 'auto' })
            gallery.querySelector('.carousel-item.active video')?.play().catch(() => {})
        }

        // A film plays only while its slide is shown
        gallery.addEventListener('slide.bs.carousel', (event) => {
            gallery.querySelectorAll('video').forEach((video) => video.pause())
            event.relatedTarget?.querySelectorAll('video').forEach((video) => video.play().catch(() => {}))
        })
        if ('IntersectionObserver' in window) {
            const nearScreen = new IntersectionObserver((entries) => {
                if (!entries.some((entry) => entry.isIntersecting)) return
                loadPictures()
                nearScreen.disconnect()
            }, { rootMargin: '600px' })
            nearScreen.observe(gallery)
        } else {
            loadPictures()
        }
    })
}


// Fill the page title, the name, the banner text and the copyright line
function applyConfig(config) {
    Object.keys(config).forEach(key => {
        try {
            document.getElementById(key).innerHTML = config[key]
        } catch {
            console.log("Unknown id and value: " + key + "," + config[key].toString())
        }
    })
}

// Load the text files of the current language into the page.
// "cache: no-cache" asks the server every time whether a file has changed,
// so that edited text shows up on the next visit.
function loadContent() {
    const dir = content_dirs[language]
    const count = ++loadCount
    const isLatest = () => count === loadCount

    fetch(dir + config_file, { cache: 'no-cache' })
        .then(response => response.text())
        .then(text => {
            if (isLatest()) applyConfig(jsyaml.load(text))
        })
        .catch(error => console.log(error));

    marked.use({ mangle: false, headerIds: false })
    return Promise.all(section_names.map((name) => {
        return fetch(dir + name + '.md', { cache: 'no-cache' })
            .then(response => response.text())
            .then(markdown => {
                if (isLatest()) {
                    document.getElementById(name + '-md').innerHTML = marked.parse(markdown)
                }
            })
            .catch(error => console.log(error));
    }))
}

function showLanguageOnButtons() {
    document.querySelectorAll('.lang-button').forEach((button) => {
        button.setAttribute('aria-pressed', String(button.dataset.lang === language))
    })
}

// Where the visitor is inside the page: the section on screen and the relative
// position inside it. The two languages give the sections different lengths,
// so the same relative position is restored after a switch.
function readPosition() {
    const y = window.scrollY + 90
    for (const section of document.querySelectorAll('section[id]')) {
        const top = section.getBoundingClientRect().top + window.scrollY
        const height = section.offsetHeight
        if (y < top + height) return { id: section.id, ratio: (y - top) / height }
    }
    return null
}

function restorePosition(position) {
    if (!position) return
    const section = document.getElementById(position.id)
    if (!section) return
    const top = section.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top: Math.max(0, top + position.ratio * section.offsetHeight - 90), behavior: 'instant' })
}

function setLanguage(next, remember) {
    if (next === language) return

    const position = readPosition()
    language = next
    document.documentElement.lang = next
    if (remember) {
        try {
            window.localStorage.setItem('language', next)
        } catch (error) {
            console.log(error)
        }
    }
    showLanguageOnButtons()
    document.querySelectorAll('.project-gallery img[data-placeholder]').forEach((image) => {
        image.src = placeholder_images[language]
    })

    loadContent().then(() => {
        restorePosition(position)
        bootstrap.ScrollSpy.getInstance(document.body)?.refresh()
    })
}


// Copying the e-mail address. Browsers only allow the clipboard to be written
// after a click, and some only through the older method used here as a fallback.
function legacyCopy(text) {
    const area = document.createElement('textarea')
    area.value = text
    area.setAttribute('readonly', '')
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    let copied = false
    try {
        copied = document.execCommand('copy')
    } catch (error) {
        copied = false
    }
    document.body.removeChild(area)
    return copied
}

function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
        return navigator.clipboard.writeText(text).then(() => true, () => legacyCopy(text))
    }
    return Promise.resolve(legacyCopy(text))
}

// A click on an element with data-copy copies that text and confirms it
function copyOnClick(button) {
    const label = button.querySelector('.copy-label')
    const icon = button.querySelector('i')
    if (!label || button.dataset.copying) return

    const original = label.textContent
    const originalIcon = icon ? icon.className : ''
    copyText(button.dataset.copy).then((copied) => {
        button.dataset.copying = 'true'
        button.style.minWidth = button.offsetWidth + 'px'
        if (copied) {
            label.textContent = button.dataset.copied
            if (icon) icon.className = 'bi bi-clipboard-check'
            button.classList.add('copied')
        } else {
            // The address could not be copied: select it, so that Ctrl+C works.
            const selection = window.getSelection()
            selection.selectAllChildren(label)
        }
        setTimeout(() => {
            label.textContent = original
            if (icon) icon.className = originalIcon
            button.classList.remove('copied')
            button.style.minWidth = ''
            delete button.dataset.copying
        }, 2000)
    })
}


window.addEventListener('DOMContentLoaded', event => {

    // Collapse responsive navbar when toggler is visible
    const navbarToggler = document.body.querySelector('.navbar-toggler');
    const responsiveNavItems = [].slice.call(
        document.querySelectorAll('#navbarResponsive .nav-link')
    );
    responsiveNavItems.map(function (responsiveNavItem) {
        responsiveNavItem.addEventListener('click', () => {
            if (window.getComputedStyle(navbarToggler).display !== 'none') {
                navbarToggler.click();
            }
        });
    });

    // Language buttons
    showLanguageOnButtons()
    document.querySelectorAll('.lang-button').forEach((button) => {
        button.addEventListener('click', () => setLanguage(button.dataset.lang, true))
    });

    // The e-mail badge is loaded together with the page text,
    // so clicks on it are caught here for the whole page
    document.addEventListener('click', (event) => {
        if (!(event.target instanceof Element)) return
        const button = event.target.closest('[data-copy]')
        if (button) copyOnClick(button)
    })

    // Research galleries
    buildGalleries();

    // Texts, then the Bootstrap scrollspy of the navigation
    loadContent().then(() => {
        const mainNav = document.body.querySelector('#mainNav');
        if (mainNav) {
            new bootstrap.ScrollSpy(document.body, {
                target: '#mainNav',
                offset: 74,
            });
        }
    });

});

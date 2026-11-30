// Must be split into rows and columns
async function fetch_itms(repo, type, dest, compHTML = null) {
    if (!dest) {
        console.warn(`Destination element not found for ${repo}`);
        return;
    }

    const metaData = `${repo}/meta.txt`;
    let lines = [];
    let numItms = 0;

    try {
        const response = await fetch(metaData);
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        const text = await response.text();
        lines = text
            .split(/\r?\n/)
            .map(line => line.trim())
            .filter(line => line.length > 0);
        // first line of meta.txt must be an integer
        numItms = parseInt(lines[0], 10) || 0;
    } catch (error) {
        console.error(`Could not load metadata from ${metaData}:`, error);
        const errorMsg = document.createElement('p');
        errorMsg.textContent = "Gallery metadata unavailable.";
        dest.appendChild(errorMsg);
        return;
    }

    const container = document.createElement('div');
    container.className = "container";

    const row = document.createElement('div');
    row.className = "row";

    for (let i = 0; i < numItms; i++) {
        const col = document.createElement('div');
        col.className = "column";
        let name = lines[i+1]
        const fullLink = `${repo}/${name}`;
        const itm = document.createElement(type);
        itm.className = 'display-Element'
        itm.src = fullLink;

        if (type === 'video' || type === 'audio') {
            itm.controls = true;
        }

        const description = document.createElement('p');
        description.textContent = name
            .replaceAll('.png', '')
            .replaceAll('-', '')
            .replaceAll('_', ' ')
            .replaceAll('.mp4', '')
            .replaceAll('.mp3', '')
            .replaceAll('.jpg', '') || "";

        col.appendChild(itm);
        col.appendChild(description);

        if (compHTML) {
            const compWrapper = document.createElement('div');
            compWrapper.innerHTML = compHTML;
            col.appendChild(compWrapper);
        }

        row.appendChild(col);
    }

    container.appendChild(row);
    dest.appendChild(container);
}

// Shared play/pause handler for media buttons
function handleMediaToggle(event, selector, tagName) {
    const btn = event.target.closest(selector);
    if (!btn) return;

    const column = btn.closest('.column');
    const media = column ? column.querySelector(tagName) : null;

    if (media) {
        if (media.paused) {
            media.play();
            btn.textContent = 'Pause';
        } else {
            media.pause();
            btn.textContent = 'Play';
        }
    }
}

document.addEventListener('click', (event) => {
    handleMediaToggle(event, '.videoBtn', 'video');
    handleMediaToggle(event, '.audioBtn', 'audio');
});

document.addEventListener("DOMContentLoaded", async () => {
    const photobox = document.getElementById("photoscroll");
    const videobox = document.getElementById("vidscroll");
    const musicbox = document.getElementById("musicscroll");
    const designbox = document.getElementById("designscroll");

    const videoComp = '<button type="button" class="videoBtn">Play</button>';
    const audioComp = '<button type="button" class="audioBtn">Play</button>';

    await Promise.all([
        fetch_itms('./assets/gallery', 'img', photobox),
        fetch_itms('./assets/vidgallery', 'video', videobox, videoComp),
        fetch_itms('./assets/musicgallery', 'audio', musicbox, audioComp),
        fetch_itms('./assets/designgallery', 'img', designbox)
    ]);
});



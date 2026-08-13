let songs = [];

let currentSongIndex = -1;

let isShuffle = false;

let isRepeat = false;

let isMuted = false;

let previousVolume = 1;

let likedSongIds =
    JSON.parse(localStorage.getItem("likedSongs")) || [];

let recentSongIds =
    JSON.parse(localStorage.getItem("recentSongs")) || [];


const cardsContainer =
    document.getElementById("cards");

const searchResultsContainer =
    document.getElementById("searchResults");

const searchResultsSection =
    document.getElementById("searchResultsSection");

const likedSongsContainer =
    document.getElementById("likedSongs");

const recentSongsContainer =
    document.getElementById("recentSongs");

const searchInput =
    document.getElementById("searchInput");

const clearSearchButton =
    document.getElementById("clearSearch");

const audioPlayer =
    document.getElementById("audioPlayer");

const currentSongImage =
    document.getElementById("currentSongImage");

const currentSongTitle =
    document.getElementById("currentSongTitle");

const currentSongArtist =
    document.getElementById("currentSongArtist");

const playPauseButton =
    document.getElementById("playPauseButton");

const previousButton =
    document.getElementById("previousButton");

const nextButton =
    document.getElementById("nextButton");

const shuffleButton =
    document.getElementById("shuffleButton");

const repeatButton =
    document.getElementById("repeatButton");

const progressBar =
    document.getElementById("progressBar");

const currentTimeElement =
    document.getElementById("currentTime");

const durationElement =
    document.getElementById("duration");

const volumeBar =
    document.getElementById("volumeBar");

const muteButton =
    document.getElementById("muteButton");

const queueButton =
    document.getElementById("queueButton");

const queuePanel =
    document.getElementById("queuePanel");

const closeQueueButton =
    document.getElementById("closeQueueButton");

const queueList =
    document.getElementById("queueList");

const likeButton =
    document.getElementById("likeButton");

const startListeningButton =
    document.getElementById("startListening");

const showAllSongsButton =
    document.getElementById("showAllSongs");

const homeLink =
    document.getElementById("homeLink");

const searchLink =
    document.getElementById("searchLink");

const libraryLink =
    document.getElementById("libraryLink");

const likedSongsButton =
    document.getElementById("likedSongsButton");

const createPlaylistButton =
    document.getElementById("createPlaylistButton");

const menuButton =
    document.getElementById("menuButton");

const sidebar =
    document.getElementById("sidebar");

const sidebarOverlay =
    document.getElementById("sidebarOverlay");

const profileButton =
    document.getElementById("profileButton");

const backButton =
    document.getElementById("backButton");

const forwardButton =
    document.getElementById("forwardButton");

const notification =
    document.getElementById("notification");

const notificationMessage =
    document.getElementById("notificationMessage");

document.addEventListener("DOMContentLoaded", () => {

    setupApplication();

});


async function setupApplication() {

    try {

        await loadSongs();

        renderAllSongs();

        renderLikedSongs();

        renderRecentSongs();

        updateQueue();

        setupEventListeners();

        updatePlayerButtons();

        updateLikeButton();

        console.log("Laif Music loaded successfully.");

    }

    catch (error) {

        console.error(
            "Application initialization failed:",
            error
        );

        showNotification(
            "Unable to load your music library."
        );

    }

}

async function loadSongs() {

    try {

        const response =
            await fetch("file.json");

        if (!response.ok) {

            throw new Error(
                `HTTP error: ${response.status}`
            );

        }

        const data =
            await response.json();


        if (!Array.isArray(data)) {

            throw new Error(
                "file.json must contain an array."
            );

        }


        songs = data;


        console.log(
            `${songs.length} songs loaded.`
        );

    }

    catch (error) {

        console.error(
            "Could not load file.json:",
            error
        );


        if (cardsContainer) {

            cardsContainer.innerHTML = `

                <div class="empty-state">

                    <i class="fa-solid fa-triangle-exclamation"></i>

                    <h3>
                        Music Library Could Not Load
                    </h3>

                    <p>
                        Make sure file.json is in the same
                        folder as index.html.
                    </p>

                </div>

            `;

        }

        throw error;

    }

}
function createSongCard(song) {

    const card =
        document.createElement("article");

    card.className = "song-card";

    card.dataset.songId = song.id;


    const isLiked =
        likedSongIds.includes(song.id);


    card.innerHTML = `

        <div class="song-card-image">

            <img
                src="${escapeHTML(normalizeImagePath(song.image))}"
                alt="${escapeHTML(song.title)}"
                loading="lazy"
                onerror="this.src='music images/default.jpg'"
            >


            <button
                type="button"
                class="card-play-button"
                data-action="play"
                data-id="${song.id}"
                aria-label="Play ${escapeHTML(song.title)}"
                title="Play"
            >

                <i class="fa-solid fa-play"></i>

            </button>


            <button
                type="button"
                class="card-like-button ${isLiked ? "liked" : ""}"
                data-action="like"
                data-id="${song.id}"
                aria-label="Like ${escapeHTML(song.title)}"
                title="Like"
            >

                <i
                    class="${
                        isLiked
                            ? "fa-solid"
                            : "fa-regular"
                    } fa-heart"
                ></i>

            </button>

        </div>


        <div class="card-content">

            <h3 title="${escapeHTML(song.title)}">

                ${escapeHTML(song.title)}

            </h3>


            <p title="${escapeHTML(song.description || "Laif Music")}">

                ${escapeHTML(
                    song.description || "Laif Music"
                )}

            </p>


            <div class="card-bottom">

                <span class="song-duration">

                    ${escapeHTML(
                        song.duration || "0:00"
                    )}

                </span>


                <button
                    type="button"
                    class="card-menu-button"
                    data-action="queue"
                    data-id="${song.id}"
                    title="Add to Queue"
                    aria-label="Add to queue"
                >

                    <i class="fa-solid fa-ellipsis"></i>

                </button>

            </div>

        </div>

    `;


    return card;

}


function renderAllSongs(songList = songs) {

    if (!cardsContainer) return;


    cardsContainer.innerHTML = "";


    if (!songList.length) {

        cardsContainer.innerHTML = createEmptyState(
            "No Songs Found",
            "Your music library is empty."
        );

        return;

    }


    const fragment =
        document.createDocumentFragment();


    songList.forEach(song => {

        fragment.appendChild(
            createSongCard(song)
        );

    });


    cardsContainer.appendChild(fragment);

}

function renderSearchResults(results) {

    if (!searchResultsContainer) return;


    searchResultsContainer.innerHTML = "";


    if (!results.length) {

        searchResultsContainer.innerHTML =
            createEmptyState(
                "No Results",
                "Try searching for another song."
            );

        return;

    }


    const fragment =
        document.createDocumentFragment();


    results.forEach(song => {

        fragment.appendChild(
            createSongCard(song)
        );

    });


    searchResultsContainer.appendChild(fragment);

}

function createEmptyState(title, message) {

    return `

        <div class="empty-state">

            <i class="fa-solid fa-music"></i>

            <h3>
                ${escapeHTML(title)}
            </h3>

            <p>
                ${escapeHTML(message)}
            </p>

        </div>

    `;

}

function playSong(songId, autoplay = true) {

    const index =
        songs.findIndex(
            song => Number(song.id) === Number(songId)
        );


    if (index === -1) {

        showNotification(
            "Song could not be found."
        );

        return;

    }


    currentSongIndex = index;


    const song =
        songs[currentSongIndex];

    audioPlayer.src =
        normalizeAudioPath(song.audio);


    audioPlayer.load();

    currentSongImage.src =
        normalizeImagePath(song.image);

    currentSongImage.alt =
        song.title;


    currentSongTitle.textContent =
        song.title;


    currentSongArtist.textContent =
        song.description ||
        "Laif Music";

    addToRecentlyPlayed(song.id);

    updateLikeButton();

    if (autoplay) {

        const playPromise =
            audioPlayer.play();


        if (playPromise !== undefined) {

            playPromise.catch(error => {

                console.warn(
                    "Browser blocked autoplay:",
                    error
                );

                showNotification(
                    "Click Play to start the song."
                );

            });

        }

    }


    updatePlayerButtons();

    updateQueue();

}

function togglePlayPause() {

    if (currentSongIndex === -1) {

        if (songs.length > 0) {

            playSong(
                songs[0].id,
                true
            );

        }

        return;

    }


    if (audioPlayer.paused) {

        audioPlayer.play()
            .then(() => {

                updatePlayerButtons();

            })
            .catch(error => {

                console.error(
                    "Playback failed:",
                    error
                );

                showNotification(
                    "Unable to play this song."
                );

            });

    }

    else {

        audioPlayer.pause();

    }


    updatePlayerButtons();

}

function updatePlayerButtons() {

    if (!playPauseButton) return;


    const icon =
        playPauseButton.querySelector("i");


    if (!icon) return;


    if (
        currentSongIndex !== -1 &&
        !audioPlayer.paused
    ) {

        icon.className =
            "fa-solid fa-pause";

        playPauseButton.title =
            "Pause";

        playPauseButton.setAttribute(
            "aria-label",
            "Pause"
        );

    }

    else {

        icon.className =
            "fa-solid fa-play";

        playPauseButton.title =
            "Play";

        playPauseButton.setAttribute(
            "aria-label",
            "Play"
        );

    }

}

function nextSong() {

    if (!songs.length) return;


    if (isShuffle) {

        currentSongIndex =
            getRandomSongIndex();

    }

    else {

        currentSongIndex =
            (currentSongIndex + 1) %
            songs.length;

    }


    playSong(
        songs[currentSongIndex].id,
        true
    );

}

function previousSong() {

    if (!songs.length) return;

    if (
        audioPlayer.currentTime > 3
    ) {

        audioPlayer.currentTime = 0;

        return;

    }


    if (isShuffle) {

        currentSongIndex =
            getRandomSongIndex();

    }

    else {

        currentSongIndex =
            (
                currentSongIndex - 1 +
                songs.length
            ) %
            songs.length;

    }


    playSong(
        songs[currentSongIndex].id,
        true
    );

}

function getRandomSongIndex() {

    if (songs.length <= 1) {

        return 0;

    }


    let randomIndex;


    do {

        randomIndex =
            Math.floor(
                Math.random() * songs.length
            );

    }

    while (
        randomIndex === currentSongIndex
    );


    return randomIndex;

}

function toggleShuffle() {

    isShuffle =
        !isShuffle;


    shuffleButton?.classList.toggle(
        "active",
        isShuffle
    );


    showNotification(
        isShuffle
            ? "Shuffle enabled"
            : "Shuffle disabled"
    );

}


function toggleRepeat() {

    isRepeat =
        !isRepeat;


    repeatButton?.classList.toggle(
        "active",
        isRepeat
    );


    showNotification(
        isRepeat
            ? "Repeat enabled"
            : "Repeat disabled"
    );

}

function handleSongEnded() {

    if (isRepeat) {

        audioPlayer.currentTime = 0;

        audioPlayer.play();

        return;

    }


    nextSong();

}

function updateProgress() {

    if (!audioPlayer.duration) {

        progressBar.value = 0;

        return;

    }


    const percentage =
        (
            audioPlayer.currentTime /
            audioPlayer.duration
        ) * 100;


    progressBar.value =
        percentage;


    currentTimeElement.textContent =
        formatTime(
            audioPlayer.currentTime
        );


    durationElement.textContent =
        formatTime(
            audioPlayer.duration
        );

}

function seekSong() {

    if (!audioPlayer.duration) return;


    const percentage =
        Number(progressBar.value);


    audioPlayer.currentTime =
        (
            percentage / 100
        ) *
        audioPlayer.duration;

}

function formatTime(seconds) {

    if (
        !Number.isFinite(seconds) ||
        seconds < 0
    ) {

        return "0:00";

    }


    const minutes =
        Math.floor(seconds / 60);


    const remainingSeconds =
        Math.floor(seconds % 60);


    return `${minutes}:${String(
        remainingSeconds
    ).padStart(2, "0")}`;

}


function updateDuration() {

    if (!audioPlayer.duration) return;


    durationElement.textContent =
        formatTime(
            audioPlayer.duration
        );

}

function changeVolume() {

    const volume =
        Number(volumeBar.value);


    audioPlayer.volume =
        volume;


    if (volume > 0) {

        isMuted = false;

        updateVolumeIcon();

    }

}

function toggleMute() {

    if (!isMuted) {

        previousVolume =
            audioPlayer.volume ||
            Number(volumeBar.value) ||
            1;


        audioPlayer.volume = 0;

        volumeBar.value = 0;

        isMuted = true;

    }

    else {

        audioPlayer.volume =
            previousVolume;


        volumeBar.value =
            previousVolume;


        isMuted = false;

    }


    updateVolumeIcon();

}


function updateVolumeIcon() {

    if (!muteButton) return;


    const icon =
        muteButton.querySelector("i");


    if (!icon) return;


    if (
        isMuted ||
        audioPlayer.volume === 0
    ) {

        icon.className =
            "fa-solid fa-volume-xmark";

    }

    else if (
        audioPlayer.volume < 0.5
    ) {

        icon.className =
            "fa-solid fa-volume-low";

    }

    else {

        icon.className =
            "fa-solid fa-volume-high";

    }

}

function searchSongs() {

    const query =
        searchInput.value
            .trim()
            .toLowerCase();


    if (!query) {

        searchResultsSection.classList.remove("active");

        searchResultsSection.style.display =
            "none";

        clearSearchButton.style.display =
            "none";

        renderAllSongs();

        return;

    }


    clearSearchButton.style.display =
        "block";


    const results =
        songs.filter(song => {

            const title =
                String(song.title || "")
                    .toLowerCase();

            const description =
                String(song.description || "")
                    .toLowerCase();


            return (
                title.includes(query) ||
                description.includes(query)
            );

        });


    searchResultsSection.classList.add("active");

    searchResultsSection.style.display =
        "block";


    renderSearchResults(results);


    searchResultsSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

}


function clearSearch() {

    searchInput.value = "";

    clearSearchButton.style.display =
        "none";


    searchResultsSection.classList.remove("active");

    searchResultsSection.style.display =
        "none";


    renderAllSongs();


    searchInput.focus();

}


function toggleLikeSong(songId) {

    const id =
        Number(songId);


    const existingIndex =
        likedSongIds.indexOf(id);


    if (existingIndex === -1) {

        likedSongIds.push(id);

        showNotification(
            "Song added to Liked Songs."
        );

    }

    else {

        likedSongIds.splice(
            existingIndex,
            1
        );

        showNotification(
            "Song removed from Liked Songs."
        );

    }


    saveLikedSongs();


    updateLikeButton();

    renderAllSongs();

    renderLikedSongs();

}

function updateLikeButton() {

    if (!likeButton) return;


    const icon =
        likeButton.querySelector("i");


    if (!icon) return;


    if (currentSongIndex === -1) {

        icon.className =
            "fa-regular fa-heart";

        likeButton.classList.remove(
            "liked"
        );

        return;

    }


    const currentSong =
        songs[currentSongIndex];


    const liked =
        likedSongIds.includes(
            Number(currentSong.id)
        );


    if (liked) {

        icon.className =
            "fa-solid fa-heart";

        likeButton.classList.add(
            "liked"
        );

    }

    else {

        icon.className =
            "fa-regular fa-heart";

        likeButton.classList.remove(
            "liked"
        );

    }

}

function renderLikedSongs() {

    if (!likedSongsContainer) return;


    const likedSongs =
        likedSongIds
            .map(id =>
                songs.find(
                    song =>
                        Number(song.id) ===
                        Number(id)
                )
            )
            .filter(Boolean);


    likedSongsContainer.innerHTML = "";


    if (!likedSongs.length) {

        likedSongsContainer.innerHTML =
            createEmptyState(
                "No Liked Songs",
                "Songs you like will appear here."
            );

        return;

    }


    const fragment =
        document.createDocumentFragment();


    likedSongs.forEach(song => {

        fragment.appendChild(
            createSongCard(song)
        );

    });


    likedSongsContainer.appendChild(
        fragment
    );

}

function addToRecentlyPlayed(songId) {

    const id =
        Number(songId);


    recentSongIds =
        recentSongIds.filter(
            existingId =>
                existingId !== id
        );


    recentSongIds.unshift(id);

    recentSongIds =
        recentSongIds.slice(0, 8);


    saveRecentSongs();


    renderRecentSongs();

}

function renderRecentSongs() {

    if (!recentSongsContainer) return;


    const recentSongs =
        recentSongIds
            .map(id =>
                songs.find(
                    song =>
                        Number(song.id) ===
                        Number(id)
                )
            )
            .filter(Boolean);


    recentSongsContainer.innerHTML = "";


    if (!recentSongs.length) {

        recentSongsContainer.innerHTML =
            createEmptyState(
                "Nothing Played Yet",
                "Your recently played songs will appear here."
            );

        return;

    }


    const fragment =
        document.createDocumentFragment();


    recentSongs.forEach(song => {

        fragment.appendChild(
            createSongCard(song)
        );

    });


    recentSongsContainer.appendChild(
        fragment
    );

}

function saveLikedSongs() {

    localStorage.setItem(
        "likedSongs",
        JSON.stringify(
            likedSongIds
        )
    );

}

function saveRecentSongs() {

    localStorage.setItem(
        "recentSongs",
        JSON.stringify(
            recentSongIds
        )
    );

}

function updateQueue() {

    if (!queueList) return;


    queueList.innerHTML = "";


    if (!songs.length) {

        queueList.innerHTML =
            createEmptyState(
                "Queue Empty",
                "Your songs will appear here."
            );

        return;

    }


    songs.forEach((song, index) => {

        const item =
            document.createElement("div");


        item.className =
            "queue-item";


        if (
            index === currentSongIndex
        ) {

            item.classList.add(
                "active"
            );

        }


        item.dataset.songId =
            song.id;


        item.innerHTML = `

            <img
                src="${escapeHTML(normalizeImagePath(song.image))}"
                alt="${escapeHTML(song.title)}"
                onerror="this.src='music images/default.jpg'"
            >


            <div class="queue-item-info">

                <h4>
                    ${escapeHTML(song.title)}
                </h4>

                <p>
                    ${escapeHTML(
                        song.description ||
                        "Laif Music"
                    )}
                </p>

            </div>


            <span class="queue-duration">

                ${escapeHTML(
                    song.duration || "0:00"
                )}

            </span>

        `;


        item.addEventListener(
            "click",
            () => {

                playSong(
                    song.id,
                    true
                );

            }
        );


        queueList.appendChild(item);

    });

}


function openQueue() {

    queuePanel?.classList.add(
        "active"
    );

}

function closeQueue() {

    queuePanel?.classList.remove(
        "active"
    );

}


function openSidebar() {

    sidebar?.classList.add(
        "open"
    );


    sidebarOverlay?.classList.add(
        "active"
    );


    document.body.style.overflow =
        "hidden";

}


function closeSidebar() {

    sidebar?.classList.remove(
        "open"
    );


    sidebarOverlay?.classList.remove(
        "active"
    );


    document.body.style.overflow =
        "";

}


function setActiveNavigation(activeLink) {

    document
        .querySelectorAll(".nav-link")
        .forEach(link => {

            link.classList.remove(
                "active"
            );

        });


    activeLink?.classList.add(
        "active"
    );

}


function goHome(event) {

    event?.preventDefault();


    setActiveNavigation(
        homeLink
    );


    document
        .getElementById("homeSection")
        ?.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });


    closeSidebar();

}


function goSearch(event) {

    event?.preventDefault();


    setActiveNavigation(
        searchLink
    );


    searchInput?.focus();


    document
        .querySelector(".top-navbar")
        ?.scrollIntoView({
            behavior: "smooth"
        });


    closeSidebar();

}


function goLibrary(event) {

    event?.preventDefault();


    setActiveNavigation(
        libraryLink
    );


    document
        .getElementById("musicSection")
        ?.scrollIntoView({
            behavior: "smooth"
        });


    closeSidebar();

}


function showLikedSongs() {

    document
        .getElementById("likedSection")
        ?.scrollIntoView({
            behavior: "smooth"
        });


    closeSidebar();

}

function showAllSongs() {

    searchInput.value = "";

    searchResultsSection.classList.remove("active");

    searchResultsSection.style.display =
        "none";


    renderAllSongs();


    document
        .getElementById("musicSection")
        ?.scrollIntoView({
            behavior: "smooth"
        });

}

function startListening() {

    if (!songs.length) {

        showNotification(
            "No songs are available."
        );

        return;

    }


    document
        .getElementById("musicSection")
        ?.scrollIntoView({
            behavior: "smooth"
        });


    if (currentSongIndex === -1) {

        playSong(
            songs[0].id,
            true
        );

    }

    else {

        togglePlayPause();

    }

}


function createPlaylist() {

    showNotification(
        "Playlist feature is ready for the next upgrade."
    );

}


function openProfile() {

    showNotification(
        "Welcome, Laif Ahmed!"
    );

}


function goBack() {

    window.history.back();

}

function goForward() {

    window.history.forward();

}

let notificationTimer;


function showNotification(message) {

    if (
        !notification ||
        !notificationMessage
    ) {

        return;

    }


    notificationMessage.textContent =
        message;


    notification.classList.add(
        "show"
    );


    clearTimeout(
        notificationTimer
    );


    notificationTimer =
        setTimeout(() => {

            notification.classList.remove(
                "show"
            );

        }, 2500);

}


function normalizeImagePath(path) {

    if (!path) {

        return "music images/default.jpg";

    }


    return String(path)
        .trim()
        .replace(/\\/g, "/");

}


function normalizeAudioPath(path) {


    if (!path) {

        return "";

    }


    return String(path)
        .trim()
        .replace(/\\/g, "/")
        .replace(/^\/+/, "");

}


function escapeHTML(value) {

    return String(value ?? "")
        .replace(
            /&/g,
            "&amp;"
        )
        .replace(
            /</g,
            "&lt;"
        )
        .replace(
            />/g,
            "&gt;"
        )
        .replace(
            /"/g,
            "&quot;"
        )
        .replace(
            /'/g,
            "&#039;"
        );

}


document.addEventListener(
    "click",
    event => {

        const button =
            event.target.closest(
                "[data-action]"
            );


        if (!button) return;


        const action =
            button.dataset.action;


        const songId =
            Number(
                button.dataset.id
            );


        if (!songId) return;


        if (action === "play") {

            playSong(
                songId,
                true
            );

        }


        else if (
            action === "like"
        ) {

            toggleLikeSong(
                songId
            );

        }


        else if (
            action === "queue"
        ) {

            openQueue();

            showNotification(
                "Song added to queue."
            );

        }

    }
);


function setupEventListeners() {


    playPauseButton?.addEventListener(
        "click",
        togglePlayPause
    );


    nextButton?.addEventListener(
        "click",
        nextSong
    );


    previousButton?.addEventListener(
        "click",
        previousSong
    );


    shuffleButton?.addEventListener(
        "click",
        toggleShuffle
    );


    repeatButton?.addEventListener(
        "click",
        toggleRepeat
    );

    progressBar?.addEventListener(
        "input",
        seekSong
    );


    audioPlayer?.addEventListener(
        "timeupdate",
        updateProgress
    );


    audioPlayer?.addEventListener(
        "loadedmetadata",
        updateDuration
    );


    audioPlayer?.addEventListener(
        "play",
        updatePlayerButtons
    );


    audioPlayer?.addEventListener(
        "pause",
        updatePlayerButtons
    );


    audioPlayer?.addEventListener(
        "ended",
        handleSongEnded
    );


    audioPlayer?.addEventListener(
        "error",
        () => {

            console.error(
                "Audio error:",
                audioPlayer.error
            );


            showNotification(
                "This audio file could not be loaded."
            );

        }
    );

    volumeBar?.addEventListener(
        "input",
        changeVolume
    );


    muteButton?.addEventListener(
        "click",
        toggleMute
    );

    likeButton?.addEventListener(
        "click",
        () => {

            if (
                currentSongIndex === -1
            ) {

                showNotification(
                    "Play a song first."
                );

                return;

            }


            toggleLikeSong(
                songs[currentSongIndex].id
            );

        }
    );

    searchInput?.addEventListener(
        "input",
        searchSongs
    );


    clearSearchButton?.addEventListener(
        "click",
        clearSearch
    );

    queueButton?.addEventListener(
        "click",
        openQueue
    );


    closeQueueButton?.addEventListener(
        "click",
        closeQueue
    );

    startListeningButton?.addEventListener(
        "click",
        startListening
    );


    showAllSongsButton?.addEventListener(
        "click",
        showAllSongs
    );

    homeLink?.addEventListener(
        "click",
        goHome
    );


    searchLink?.addEventListener(
        "click",
        goSearch
    );


    libraryLink?.addEventListener(
        "click",
        goLibrary
    );


    likedSongsButton?.addEventListener(
        "click",
        showLikedSongs
    );


    createPlaylistButton?.addEventListener(
        "click",
        createPlaylist
    );


    profileButton?.addEventListener(
        "click",
        openProfile
    );

    backButton?.addEventListener(
        "click",
        goBack
    );


    forwardButton?.addEventListener(
        "click",
        goForward
    );

    menuButton?.addEventListener(
        "click",
        openSidebar
    );


    sidebarOverlay?.addEventListener(
        "click",
        closeSidebar
    );


    document.addEventListener(
        "keydown",
        handleKeyboard
    );

}

function handleKeyboard(event) {


    if (
        event.target.tagName ===
            "INPUT" ||
        event.target.tagName ===
            "TEXTAREA"
    ) {

        return;

    }

    if (
        event.code ===
        "Space"
    ) {

        event.preventDefault();

        togglePlayPause();

    }

    if (
        event.code ===
        "ArrowRight"
    ) {

        nextSong();

    }


    if (
        event.code ===
        "ArrowLeft"
    ) {

        previousSong();

    }


    if (
        event.key.toLowerCase() ===
        "m"
    ) {

        toggleMute();

    }


    if (
        event.key.toLowerCase() ===
        "s"
    ) {

        toggleShuffle();

    }

}


document.addEventListener(
    "keydown",
    event => {

        if (
            event.key === "Escape"
        ) {

            closeSidebar();

            closeQueue();

        }

    }
);


window.addEventListener(
    "resize",
    () => {

        if (
            window.innerWidth > 800
        ) {

            closeSidebar();

        }

    }
);


if (audioPlayer) {

    audioPlayer.volume = 1;

}


if (volumeBar) {

    volumeBar.value = 1;

}

if (
    searchResultsSection
) {

    searchResultsSection.style.display =
        "none";

}

updateVolumeIcon();

updatePlayerButtons();

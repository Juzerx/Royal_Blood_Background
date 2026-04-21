                    let currentSong = "";
                    lastTriggerTime = 0;
                    let overlayActive = false;
                    let interval = 40000;
                    let overlayDuration = 10000;
                    let useVideos = true;
                    let useArtist = false;
                    let useTrack = false;

                    //set settings
                    function livelyPropertyListener(name, val) {
                        switch(name){
                            case "videoUse":
                                useVideos = val ? true : false;
                            break;
                            case "UseTrackTitle":
                                useTrack = val ? true : false;
                            break;
                            case "UseArtist":
                                useArtist = val ? true : false;
                            break;
                        }
                    }

                    tester = document.getElementById("testeo");
                    const overlays = {
                        "Mad Visions": "videos/madvisions.mp4",
                        "Who Needs Friends": "videos/WhoNeedsFriends.mp4",
                        "Oblivion": "videos/oblivion.mp4",
                        "Million and One": "videos/millionandone.mp4",
                        "All We Have Is Now": "videos/AllWeHaveIsNow.mp4",
                        "Either You Want It":"videos/EitherYouWantIt.mp4",
                        "Hold On": "videos/HoldOn.mp4"
                    };

                    //get name of track
                    function livelyCurrentTrack(data) {
                        
                        let obj = JSON.parse(data);
                        if (!obj) {
                            currentSong = "";
                            return;
                        };

                        const title = document.getElementById("title");
                                                
                        if(currentSong !== obj.Title) {
                            currentSong = obj.Title;
                            if(useTrack == true) title.innerText = obj.Title;
                            if(useArtist == true) title.innerText = obj.Artist;
                            tester.innerText = currentSong;
                            if(overlays[currentSong] != null){
                                lastTriggerTime = Date.now() - (interval - 10000);
                                tester.style.color = "red";
                            } else {
                                tester.style.color = "white";
                        }

                    }

                    }
                    //text
                    let baseScale = 1;
                    let displayScale = 1;

                    let energy = 0;
                    let lastBass = 0;
                    let kick = 0;

                    const BASE_SCALE = 0.9;   // tamaño mínimo
                    const MAX_SCALE  = 1.3;   // tamaño máximo

                    let kickVisual = 0;

                    function livelyAudioListener(audioArray) {
                        //tester.innerText = Date.now() - lastTriggerTime;


                        let bass = audioArray.slice(0, 10); // first 10 = bass
                        let bassAvg = bass.reduce((a,b)=>a+b,0)/bass.length;

                        let energy = bassAvg * 70;

                        let delta = bassAvg - lastBass;
                        if(delta > 0.12) {
                            kick = 30;
                            kickVisual = 0.3;
                        }

                        lastBass = bassAvg;

                        kick *= .85;

                        let total = energy + kick;
                        baseScale = mapRangeUnclamped(total, 0, 70, 1, 1.2);
                        // let scale = mapRangeUnclamped(total, 0, 70, 1, 1.05);
                        // let stretch = mapRangeUnclamped(total, 0, 70, 1, 1.05);

                        // aplicar (sin glitch)
                        // title.style.transform = `
                        //     translateY(-50%)
                        //     scale(${scale})
                        //     scaleX(${stretch})
                        // `;        
                        checkOverlayTrigger();
                    }
                    let finalscale = baseScale + kickVisual;
                    function animateTitle() {
                        const title = document.getElementById("title");

                        displayScale += (baseScale - displayScale) * 0.40;


                        title.style.transform =  `
                        translateY(-50%)
                        scale(${displayScale})
                        `;
                        
                        requestAnimationFrame(animateTitle);
                    }
                    animateTitle();

                    function mapRange(value, inMin, inMax, outMin, outMax) {
                        return Math.max(outMin, Math.min(outMax,
                            ((value - inMin) / (inMax - inMin)) * (outMax - outMin) + outMin
                        ));
                    }
                    function mapRangeUnclamped(value, inMin, inMax, outMin, outMax) {
                        return ((value - inMin) / (inMax - inMin)) * (outMax - outMin) + outMin;
                    }

                    //flashings


                    function playOverlay(src) {
                        const video = document.getElementById("overlayVideo");
                        const title = document.getElementById("title");

                        overlayActive = true;

                        video.src = src;
                        requestAnimationFrame(() => {
                            overlayVideo.style.opacity = "1";
                            title.style.opacity = "0";
                        });
                        overlayVideo.offsetHeight;
                        video.currentTime = 0;
                        video.play();

                        // hide text
                        //title.style.display = "none";

                        setTimeout(() => {
                            video.pause();
                            video.style.opacity = 0;
                            requestAnimationFrame(() => {
                                title.style.opacity = "1";
                            })
                            overlayActive = false;
                        }, overlayDuration);
                    }
                    function checkOverlayTrigger() {
                        if (!currentSong) return;

                        // only trigger if song has overlay
                        if (!overlays[currentSong]) return;

                        let now = Date.now();

                        tester.innerText = "funcionando";

                        if (!overlayActive && (lastTriggerTime === 0 || now - lastTriggerTime > interval) && useVideos == true) {

                            playOverlay(overlays[currentSong]);
                            lastTriggerTime = now;
                        }

                    }
                    //debug
                    const debugBtn = document.getElementById("debugBtn");
                    const overlayVideo = document.getElementById("overlayVideo");

                    debugBtn.onclick = async () => {
                        console.log("Botón presionado");

                        try {
                            overlayVideo.src = "videos/madvisions.mp4"; // usa un video seguro
                            overlayVideo.style.display = "block";
                            overlayVideo.style.opacity = 1;
                            overlayVideo.currentTime = 0;

                            await overlayVideo.play();

                            console.log("Video reproduciéndose ✅");

                        } catch (err) {
                            console.error("Error al reproducir ❌:", err);
                        }
                    };

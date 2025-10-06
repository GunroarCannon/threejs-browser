// Scene setup
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x222233);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 1.6, .3); // Adjustable: Start 3 units back from HTML panel

// Renderers
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.domElement.style.position = 'absolute';
renderer.domElement.style.top = '0';
document.body.appendChild(renderer.domElement);

const cssRenderer = new THREE.CSS3DRenderer();
cssRenderer.setSize(window.innerWidth, window.innerHeight);
cssRenderer.domElement.style.position = 'absolute';
cssRenderer.domElement.style.top = '0';
cssRenderer.domElement.style.pointerEvents = 'none';
document.body.appendChild(cssRenderer.domElement);

// Custom FPS Controls
class SimpleFPSControls {
    
    constructor(camera, domElement) {
        this.camera = camera;
        this.domElement = domElement;
        this.isDragging = false;
        
        // Adjustable values
        this.sensitivity = 0.01;    // Mouse/touch sensitivity
        this.maxPitch = Math.PI / 3; // 60 degrees up/down
        this.minPitch = -Math.PI / 3; // 60 degrees up/down
        this.maxYaw = Math.PI / 2;   // 90 degrees left/right ← ADD THIS
        this.minYaw = -Math.PI / 2;  // 90 degrees left/right ← ADD THIS
        
        this.pitch = 0; // Vertical rotation
        this.yaw = 0;   // Horizontal rotation
        
        this.init();
    }
    
    init() {
        // Mouse events for PC
        this.domElement.addEventListener('mousedown', this.onMouseDown.bind(this));
        document.addEventListener('mousemove', this.onMouseMove.bind(this));
        document.addEventListener('mouseup', this.onMouseUp.bind(this));
        
        // Touch events for mobile
        this.domElement.addEventListener('touchstart', this.onTouchStart.bind(this));
        document.addEventListener('touchmove', this.onTouchMove.bind(this),{passive:false});
        document.addEventListener('touchend', this.onTouchEnd.bind(this), {passive: false});
        
        // Prevent context menu
        this.domElement.addEventListener('contextmenu', (e) => e.preventDefault());
        
        this.domElement.style.cursor = 'grab';
    }
    
    onMouseDown(e) {
        this.isDragging = true;
        this.domElement.style.cursor = 'grabbing';
    }
    
    onMouseMove(e) {
        if (!this.isDragging) return;
        
        this.yaw -= e.movementX * this.sensitivity;
        this.pitch -= e.movementY * this.sensitivity;
        
        // Constrain vertical look
        this.pitch = Math.max(this.minPitch, Math.min(this.maxPitch, this.pitch));
        
        this.updateCamera();
    }
    
    onMouseUp() {
        this.isDragging = false;
        this.domElement.style.cursor = 'grab';
    }
    
    onTouchStart(e) {
        this.isDragging = true;
        this.lastTouchX = e.touches[0].clientX;
        this.lastTouchY = e.touches[0].clientY;
        e.preventDefault();
    }
    
    onTouchMove(e) {
        if (!this.isDragging) return;
        
        const deltaX = e.touches[0].clientX - this.lastTouchX;
        const deltaY = e.touches[0].clientY - this.lastTouchY;
        
        this.yaw -= deltaX * this.sensitivity;
        this.pitch -= deltaY * this.sensitivity;
        
        // Constrain vertical look
        this.pitch = Math.max(this.minPitch, Math.min(this.maxPitch, this.pitch));
        
        this.lastTouchX = e.touches[0].clientX;
        this.lastTouchY = e.touches[0].clientY;
        this.updateCamera();
        e.preventDefault();
    }
    
    onTouchEnd() {
        this.isDragging = false;
    }
    updateCamera() {
    // Apply horizontal constraints
    this.yaw = Math.max(this.minYaw, Math.min(this.maxYaw, this.yaw));
    
    // Apply vertical constraints
    this.pitch = Math.max(this.minPitch, Math.min(this.maxPitch, this.pitch));
    
    // Apply rotations to camera
    this.camera.rotation.order = 'YXZ';
    this.camera.rotation.y = this.yaw;
    this.camera.rotation.x = this.pitch;
   }
    
    
    update() {
        // Called every frame - add any continuous updates here if needed
    }
}

// Initialize custom controls
const controls = new SimpleFPSControls(camera, renderer.domElement);

// Lighting
const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
directionalLight.position.set(5, 10, 7);
directionalLight.castShadow = true;
scene.add(directionalLight);

// Create interactive HTML panel
function createInteractiveHTML() {
    const htmlElement = document.createElement('div');
    htmlElement.className = 'interactive-panel';
    htmlElement.innerHTML = `
        <div style="width: 300px; height: 250px; background: rgba(40,40,60,0.95); color: white; padding: 20px; border-radius: 15px; border: 3px solid #4CAF50; box-shadow: 0 0 20px rgba(76,175,80,0.5);">
            <h3 style="margin: 0 0 15px 0; color: #4CAF50;">Control Panel</h3>
            <form id="myForm">
                <input type="text" id="username" placeholder="Enter your name" style="margin: 8px 0; padding: 10px; width: 100%; border: 1px solid #ccc; border-radius: 5px; background: rgba(255,255,255,0.1); color: white;">
                <br>
                <select id="colorSelect" style="margin: 8px 0; padding: 10px; width: 100%; border: 1px solid #ccc; border-radius: 5px; background: rgba(255,255,255,0.1); color: white;">
                    <option value="red">Red</option>
                    <option value="green">Green</option>
                    <option value="blue">Blue</option>
                    <option value="yellow">Yellow</option>
                </select>
                <br>
                <button type="button" id="submitBtn" style="margin: 8px 0; padding: 12px; width: 100%; background: #4CAF50; color: white; border: none; border-radius: 5px; cursor: pointer; font-weight: bold;">
                    Submit Data
                </button>
                <button type="button" id="resetBtn" style="margin: 4px 0; padding: 10px; width: 100%; background: #ff4444; color: white; border: none; border-radius: 5px; cursor: pointer;">
                    Reset
                </button>
            </form>
            <div id="output" style="margin-top: 15px; padding: 10px; background: rgba(0,0,0,0.3); border-radius: 5px; min-height: 20px;"></div>
        </div>
    `;
    
    // Interactive JavaScript
    const button = htmlElement.querySelector('#submitBtn');
    const resetBtn = htmlElement.querySelector('#resetBtn');
    const output = htmlElement.querySelector('#output');
    const input = htmlElement.querySelector('#username');
    const select = htmlElement.querySelector('#colorSelect');
    
    button.onclick = function() {
        if (input.value.trim()) {
            output.innerHTML = `Hello <span style="color: ${select.value}">${input.value}</span>! Welcome to the 3D world!`;
            output.style.color = 'white';
        } else {
            output.innerHTML = 'Please enter your name!';
            output.style.color = '#ff4444';
        }
    };
    
    resetBtn.onclick = function() {
        input.value = '';
        select.value = 'red';
        output.innerHTML = 'Form reset!';
        output.style.color = '#4CAF50';
    };
    
    return htmlElement;
}

function createIFramePanel(url, options = {}) {
    // Default options
    const config = {
        width: 1200,
        height: 800,
        scale: 0.001,
        position: { x: 0, y: 1.6, z: -2 },
        allowFullscreen: true,
        showBorder: true,
        ...options
    };

    // Create container
    const container = document.createElement('div');
    container.style.width = `${config.width}px`;
    container.style.height = `${config.height}px`;
    container.style.background = 'white';
    container.style.borderRadius = '10px';
    container.style.overflow = 'hidden';
    
    if (config.showBorder) {
        container.style.border = '2px solid #333';
        container.style.boxShadow = '0 0 20px rgba(0,0,0,0.3)';
    }

    // Create iframe
    const iframe = document.createElement('iframe');
    iframe.style.width = '100%';
    iframe.style.height = '100%';
    iframe.style.border = 'none';
    iframe.src = url;
    
    if (config.allowFullscreen) {
        iframe.allowFullscreen = true;
        iframe.setAttribute('allow', 'camera; microphone; geolocation; fullscreen');
    }

    container.appendChild(iframe);
    
    // Create CSS3D object
    const cssObject = new THREE.CSS3DObject(container);
    cssObject.position.set(config.position.x, config.position.y, config.position.z);
    cssObject.scale.set(config.scale, config.scale, config.scale);
    
    // Enable interactions
    container.style.pointerEvents = 'auto';
    
    return cssObject;
}

// Usage examples:
const googlePanel = createIFramePanel('https://example.com');
scene.add(googlePanel);

// With custom options:
const customPanel = createIFramePanel('http://localhost:3000', {
    width: 1400,
    height: 900,
    scale: 0.0008,
    position: { x: 2, y: 1.6, z: -3 },
    showBorder: false
});
function createEnhancedBrowserPanel(startUrl = 'https://google.com') {
    const browser = document.createElement('div');
    browser.style.width = '1400px';
    browser.style.height = '1000px';
    browser.style.background = '#2c2c2c';
    browser.style.borderRadius = '15px';
    browser.style.overflow = 'hidden';
    browser.style.boxShadow = '0 0 40px rgba(0,0,0,0.6)';
    browser.style.fontFamily = 'Arial, sans-serif';
    
    browser.innerHTML = `
        <div style="background: linear-gradient(to bottom, #565656, #454545); padding: 15px; border-bottom: 1px solid #666; display: flex; align-items: center; gap: 10px;">
            <div style="display: flex; gap: 5px;">
                <div style="width: 12px; height: 12px; border-radius: 50%; background: #ff5f57;"></div>
                <div style="width: 12px; height: 12px; border-radius: 50%; background: #ffbd2e;"></div>
                <div style="width: 12px; height: 12px; border-radius: 50%; background: #28ca42;"></div>
            </div>
            <input type="text" id="urlBar" value="${startUrl}" 
                   style="flex: 1; padding: 10px; border: none; border-radius: 20px; background: #2c2c2c; color: white; font-size: 14px;"
                   placeholder="Enter URL...">
            <button onclick="navigateToUrl()"
                    style="padding: 8px 20px; background: #007cba; color: white; border: none; border-radius: 15px; cursor: pointer; font-size: 14px;">
                ↵ Go
            </button>
        </div>
        <iframe id="browserFrame" 
                src="${startUrl}"
                style="width: 100%; height: calc(100% - 60px); border: none;"
                allowfullscreen
                allow="camera; microphone; geolocation">
        </iframe>
    `;
    
    // Global functions for the browser controls
    window.navigateToUrl = function() {
        const url = document.getElementById('urlBar').value;
        // Add http:// if missing
        const fullUrl = url.startsWith('http') ? url : 'https://' + url;
        document.getElementById('browserFrame').src = fullUrl;
        document.getElementById('urlBar').value = fullUrl;
    };
    
    // Enter key support
    browser.querySelector('#urlBar').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') window.navigateToUrl();
    });
    browser.style.pointerEvents = 'auto';
    browser.style.touchAction = 'auto';
    
    const cssObject = new THREE.CSS3DObject(browser);
    cssObject.position.set(0, 1.6, -2);
    cssObject.scale.set(0.0006, 0.0006, 0.0006); // Adjusted scale for larger browser
    scene.add(cssObject);
    
    return cssObject;
}

// Usage - much more powerful!
const cssObject =createIFramePanel('https://threejs.org', {
    position: { x: -3, y: 1.6, z: -2 }
});// createEnhancedBrowserPanel('https://gunroar.vercel.app');
// or start with your local site:
//createEnhancedBrowserPanel('http://localhost:3000');

// Create CSS3D object with interactive HTML
//const htmlElement = createInteractiveHTML();
//const cssObject = new THREE.CSS3DObject(htmlElement);

// Adjustable positions - change these values to move HTML closer/further
const htmlDistance = -2; // Distance from camera (negative = in front)
const htmlHeight = 1.6; // Height level with eyes
const htmlScale = 0.003; // Scale of HTML element

cssObject.position.set(0, htmlHeight, htmlDistance);
cssObject.scale.set(htmlScale, htmlScale, htmlScale);
scene.add(cssObject);

// Create a background box for the HTML panel
const boxGeometry = new THREE.BoxGeometry(1.2, 1.5, 0.1);
const boxMaterial = new THREE.MeshBasicMaterial({
    color: 0x333344,
    transparent: true,
    opacity: 0.3
});
const box = new THREE.Mesh(boxGeometry, boxMaterial);
box.position.copy(cssObject.position);
scene.add(box);

// Add environment
const floorGeometry = new THREE.PlaneGeometry(20, 20);
const floorMaterial = new THREE.MeshLambertMaterial({ color: 0x444455, side: THREE.DoubleSide });
const floor = new THREE.Mesh(floorGeometry, floorMaterial);
floor.rotation.x = Math.PI / 2;
floor.position.y = -2;
floor.receiveShadow = true;
scene.add(floor);

// Add some decorative cubes
const cubeGeometry = new THREE.BoxGeometry(1, 1, 1);
const cubeMaterials = [
    new THREE.MeshLambertMaterial({ color: 0xff4444 }),
    new THREE.MeshLambertMaterial({ color: 0x44ff44 }),
    new THREE.MeshLambertMaterial({ color: 0x4444ff })
];

const cubes = [];
[-4, 0, 4].forEach((x, index) => {
    const cube = new THREE.Mesh(cubeGeometry, cubeMaterials[index]);
    cube.position.set(x, 0, -5);
    cube.castShadow = true;
    scene.add(cube);
    cubes.push(cube);
});

// Handle window resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    cssRenderer.setSize(window.innerWidth, window.innerHeight);
});

// Animation loop
function animate() {
    requestAnimationFrame(animate);
    controls.update();
    
    // Optional: Add some animation to cubes
    cubes[0].rotation.x += 0.01;
    cubes[1].rotation.y += 0.01;
    cubes[2].rotation.z += 0.01;
    
    renderer.render(scene, camera);
    cssRenderer.render(scene, camera);
}

animate();
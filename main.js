/******************************************************************************
Welcome to GDB Online.
GDB online is an online compiler and debugger tool for C, C++, Python, Java, PHP, Ruby, Perl,
C#, OCaml, VB, Swift, Pascal, Fortran, Haskell, Objective-C, Assembly, HTML, CSS, JS, SQLite, Prolog.
Code, Compile, Run and Debug online from anywhere in world.

*******************************************************************************/
// Game Configuration & Data
const F1_2025_DATA = {
    circuits: [
        "Australia", "China", "Japan", "Bahrain", "Saudi Arabia", "Miami", "Emilia Romagna", "Monaco", 
        "Spain", "Canada", "Austria", "United Kingdom", "Hungary", "Belgium", "Netherlands", "Italy", 
        "Azerbaijan", "Singapore", "USA", "Mexico", "Brazil", "Las Vegas", "Qatar", "Abu Dhabi"
    ],
    teams: {
        "Red Bull": ["Verstappen", "Lawson"],
        "Mercedes": ["Hamilton", "Russell"],
        "Ferrari": ["Leclerc", "Hamilton"], // 2025 lineup
        "McLaren": ["Norris", "Piastri"],
        "Aston Martin": ["Alonso", "Stroll"],
        "Alpine": ["Gasly", "Doohan"],
        "Williams": ["Albon", "Sainz"],
        "VCARB": ["Tsunoda", "Hadjar"],
        "Sauber": ["Hulkenberg", "Bortoleto"],
        "Haas": ["Ocon", "Bearman"]
    },
    tyres: {
        "Soft": { grip: 1.2, wear: 0.05, color: "#ff0000" },
        "Medium": { grip: 1.0, wear: 0.02, color: "#ffff00" },
        "Hard": { grip: 0.8, wear: 0.005, color: "#ffffff" }
    }
};

class F1Game {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.gameState = 'MENU'; // MENU, SELECTING, RACING
        
        // Selections
        this.selectedTrack = "Monaco";
        this.selectedTeam = "Ferrari";
        this.selectedDriver = "Leclerc";
        this.selectedTyre = "Soft";

        // Physics & Car
        this.car = { x: 100, y: 100, angle: 0, speed: 0, accel: 0.2, friction: 0.98, turnSpeed: 0.05 };
        this.controls = { left: false, right: false, up: false, down: false };
        
        // Timing
        this.startTime = 0;
        this.currentTime = 0;
        this.bestLap = Infinity;

        this.initInputs();
        this.gameLoop();
    }

    initInputs() {
        // Keyboard Controls
        window.addEventListener('keydown', (e) => this.handleKey(e, true));
        window.addEventListener('keyup', (e) => this.handleKey(e, false));

        // Touch Controls (Simplified for Mobile)
        this.canvas.addEventListener('touchstart', (e) => {
            const touchX = e.touches[0].clientX;
            if (touchX < window.innerWidth / 2) this.controls.left = true;
            else this.controls.right = true;
            this.controls.up = true; // Auto-accel on touch
        });
        this.canvas.addEventListener('touchend', () => {
            this.controls.left = this.controls.right = this.controls.up = false;
        });
    }

    handleKey(e, isDown) {
        const keyMap = { 
            'ArrowUp': 'up', 'w': 'up',
            'ArrowDown': 'down', 's': 'down',
            'ArrowLeft': 'left', 'a': 'left',
            'ArrowRight': 'right', 'd': 'right'
        };
        if (keyMap[e.key]) this.controls[keyMap[e.key]] = isDown;
    }

    update() {
        if (this.gameState !== 'RACING') return;

        // Grip modifier from tyres
        const grip = F1_2025_DATA.tyres[this.selectedTyre].grip;

        if (this.controls.up) this.car.speed += this.car.accel * grip;
        if (this.controls.down) this.car.speed -= this.car.accel;
        
        this.car.speed *= this.car.friction;

        if (Math.abs(this.car.speed) > 0.1) {
            const dir = this.car.speed > 0 ? 1 : -1;
            if (this.controls.left) this.car.angle -= this.car.turnSpeed * grip * dir;
            if (this.controls.right) this.car.angle += this.car.turnSpeed * grip * dir;
        }

        this.car.x += Math.cos(this.car.angle) * this.car.speed;
        this.car.y += Math.sin(this.car.angle) * this.car.speed;

        // Update Timer
        this.currentTime = (performance.now() - this.startTime) / 1000;
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        if (this.gameState === 'RACING') {
            // Draw UI
            this.ctx.fillStyle = "white";
            this.ctx.font = "20px Arial";
            this.ctx.fillText(`Track: ${this.selectedTrack}`, 20, 30);
            this.ctx.fillText(`Driver: ${this.selectedDriver}`, 20, 60);
            this.ctx.fillText(`Time: ${this.currentTime.toFixed(3)}s`, 20, 90);
            this.ctx.fillText(`Tyre: ${this.selectedTyre}`, 20, 120);

            // Draw Car
            this.ctx.save();
            this.ctx.translate(this.car.x, this.car.y);
            this.ctx.rotate(this.car.angle);
            this.ctx.fillStyle = F1_2025_DATA.tyres[this.selectedTyre].color;
            this.ctx.fillRect(-15, -10, 30, 20); // Basic car shape
            this.ctx.restore();
        }
    }

    startRace() {
        this.gameState = 'RACING';
        this.startTime = performance.now();
    }

    gameLoop() {
        this.update();
        this.draw();
        requestAnimationFrame(() => this.gameLoop());
    }
}
window.onload = () => {
    document.body.innerHTML = `
        <div id="ui-overlay">
            <label>Team:</label>
            <select id="teamSelect" onchange="updateDrivers()"></select>
            ...
        </div>
        <canvas id="gameCanvas" width="800" height="600"></canvas>
    `;
    // 1. Initialize the Game
    const game = new F1Game('gameCanvas');

    // 2. Populate Track Selection
    const trackSelect = document.getElementById('trackSelect');
    F1_2025_DATA.circuits.forEach(track => {
        const opt = document.createElement('option');
        opt.value = opt.textContent = track;
        trackSelect.appendChild(opt);
    });

    // 3. Populate Team Selection
    const teamSelect = document.getElementById('teamSelect');
    Object.keys(F1_2025_DATA.teams).forEach(team => {
        const opt = document.createElement('option');
        opt.value = opt.textContent = team;
        teamSelect.appendChild(opt);
    });

    // 4. Update Driver list based on Team
    window.updateDrivers = () => {
        const driverSelect = document.getElementById('driverSelect');
        const team = document.getElementById('teamSelect').value;
        driverSelect.innerHTML = ''; // Clear existing
        F1_2025_DATA.teams[team].forEach(driver => {
            const opt = document.createElement('option');
            opt.value = opt.textContent = driver;
            driverSelect.appendChild(opt);
        });
    };

    // 5. Start Button Logic
    window.startGame = () => {
        game.selectedTrack = trackSelect.value;
        game.selectedTeam = teamSelect.value;
        game.selectedDriver = document.getElementById('driverSelect').value;
        game.selectedTyre = document.getElementById('tyreSelect').value;
        
        document.getElementById('ui-overlay').style.display = 'none';
        game.startRace();
    };

    // Initial driver population
    updateDrivers();
};
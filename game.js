const canvas = document.querySelector('#gameCanvas');
const c = canvas.getContext('2d');

canvas.width = 1024;
canvas.height = 576;

const gravity = 0.7;

class Sprite {
    constructor({ position, velocity, color = 'red', offset = { x: 0, y: 0 } }) {
        this.position = position;
        this.velocity = velocity;
        this.width = 50;
        this.height = 150;
        this.color = color;
        this.offset = offset;
    }

    draw() {
        c.fillStyle = this.color;
        c.fillRect(this.position.x, this.position.y, this.width, this.height);
    }

    update() {
        this.draw();
        this.position.x += this.velocity.x;
        this.position.y += this.velocity.y;

        if (this.position.y + this.height + this.velocity.y >= canvas.height - 50) {
            this.velocity.y = 0;
            this.position.y = canvas.height - 50 - this.height;
        } else {
            this.velocity.y += gravity;
        }
    }
}

class Fighter extends Sprite {
    constructor({
        position,
        velocity,
        color,
        offset = { x: 0, y: 0 },
        isPlayer = false
    }) {
        super({ position, velocity, color, offset });
        this.isPlayer = isPlayer;
        this.health = 100;
        this.isAttacking = false;
        this.attackType = null; // 'punch', 'sword'
        this.isTransformed = false;
        this.attackBox = {
            position: {
                x: this.position.x,
                y: this.position.y
            },
            offset,
            width: 100,
            height: 50
        };
    }

    draw() {
        // Base character
        c.fillStyle = this.color;

        if (this.isTransformed) {
            // Truck mode
            c.fillRect(this.position.x, this.position.y, this.width, this.height);
            // Wheels
            c.fillStyle = 'black';
            c.beginPath();
            c.arc(this.position.x + 20, this.position.y + 60, 10, 0, Math.PI * 2);
            c.arc(this.position.x + 100, this.position.y + 60, 10, 0, Math.PI * 2);
            c.fill();
        } else {
            // Robot mode
            c.fillRect(this.position.x, this.position.y, this.width, this.height);

            // Visual indicators for Optimus (Blue/Red) and Decepticon (Purple/Grey)
            if (this.isPlayer) {
                c.fillStyle = 'blue';
                c.fillRect(this.position.x + 5, this.position.y + 10, 40, 40); // Chest
                // Eyes
                c.fillStyle = 'cyan';
                c.fillRect(this.position.x + 10, this.position.y + 5, 10, 5);
                c.fillRect(this.position.x + 30, this.position.y + 5, 10, 5);
            } else {
                c.fillStyle = '#444';
                c.fillRect(this.position.x + 5, this.position.y + 10, 40, 40);
                // Eyes
                c.fillStyle = 'red';
                c.fillRect(this.position.x + 10, this.position.y + 5, 10, 5);
                c.fillRect(this.position.x + 30, this.position.y + 5, 10, 5);
            }
        }

    // Attack box visualization (optional - commented out for cleaner look)
    /*
        if (this.isAttacking) {
            c.fillStyle = 'rgba(255, 255, 255, 0.4)';
            c.fillRect(
                this.attackBox.position.x,
                this.attackBox.position.y,
                this.attackBox.width,
                this.attackBox.height
            );
        }
    */
    }

    update() {
        this.draw();

        // Update attack box position
        this.attackBox.position.x = this.position.x + this.attackBox.offset.x;
        this.attackBox.position.y = this.position.y + this.attackBox.offset.y;

        this.position.x += this.velocity.x;
        this.position.y += this.velocity.y;

        // Ground collision
        const groundLevel = canvas.height - 50;
        if (this.position.y + this.height + this.velocity.y >= groundLevel) {
            this.velocity.y = 0;
            this.position.y = groundLevel - this.height;
        } else {
            this.velocity.y += gravity;
        }

        // Screen boundaries
        if (this.position.x < 0) this.position.x = 0;
        if (this.position.x + this.width > canvas.width) this.position.x = canvas.width - this.width;
    }

    attack(type) {
        if (this.isTransformed && type !== 'transform') return;

        this.isAttacking = true;
        this.attackType = type;

        if (type === 'punch') {
            this.attackBox.width = 80;
            this.attackBox.height = 50;
            this.attackBox.offset.y = 20;
        } else if (type === 'sword') {
            this.attackBox.width = 120;
            this.attackBox.height = 20;
            this.attackBox.offset.y = 50;
        }

        setTimeout(() => {
            this.isAttacking = false;
            this.attackType = null;
        }, 150);
    }

    transform() {
        this.isTransformed = !this.isTransformed;
        if (this.isTransformed) {
            this.width = 120;
            this.height = 60;
            // Adjust position so it doesn't sink into ground
            this.position.y += 90;
        } else {
            this.width = 50;
            this.height = 150;
            this.position.y -= 90;
        }
    }
}

const player = new Fighter({
    position: { x: 100, y: 0 },
    velocity: { x: 0, y: 0 },
    color: 'red',
    isPlayer: true,
    offset: { x: 0, y: 0 }
});

const enemy = new Fighter({
    position: { x: 800, y: 100 },
    velocity: { x: 0, y: 0 },
    color: 'purple',
    offset: { x: -50, y: 0 }
});

const keys = {
    ArrowRight: { pressed: false },
    ArrowLeft: { pressed: false },
    ArrowUp: { pressed: false }
};

function rectangularCollision({ rectangle1, rectangle2 }) {
    return (
        rectangle1.attackBox.position.x + rectangle1.attackBox.width >= rectangle2.position.x &&
        rectangle1.attackBox.position.x <= rectangle2.position.x + rectangle2.width &&
        rectangle1.attackBox.position.y + rectangle1.attackBox.height >= rectangle2.position.y &&
        rectangle1.attackBox.position.y <= rectangle2.position.y + rectangle2.height
    );
}

let gameOver = false;

function determineWinner({player, enemy}) {
    gameOver = true;
    document.querySelector('#game-over').classList.remove('hidden');
    if (player.health === enemy.health) {
        document.querySelector('#result-message').innerHTML = 'Berabere!';
    } else if (player.health > enemy.health) {
        document.querySelector('#result-message').innerHTML = 'Optimus Prime Kazandı!';
    } else {
        document.querySelector('#result-message').innerHTML = 'Decepticonlar Kazandı!';
    }
}

function animate() {
    if (gameOver) return;
    window.requestAnimationFrame(animate);
    c.fillStyle = '#222';
    c.fillRect(0, 0, canvas.width, canvas.height);

    // Draw Ground
    c.fillStyle = '#444';
    c.fillRect(0, canvas.height - 50, canvas.width, 50);

    player.update();
    enemy.update();

    player.velocity.x = 0;
    enemy.velocity.x = 0;

    // Player movement
    let moveSpeed = player.isTransformed ? 8 : 5;
    if (keys.ArrowLeft.pressed) {
        player.velocity.x = -moveSpeed;
        player.attackBox.offset.x = -player.attackBox.width + player.width;
    } else if (keys.ArrowRight.pressed) {
        player.velocity.x = moveSpeed;
        player.attackBox.offset.x = 0;
    }

    // AI logic (Simplified)
    if (enemy.health > 0) {
        if (enemy.position.x > player.position.x + 60) {
            enemy.velocity.x = -2;
            enemy.attackBox.offset.x = -enemy.attackBox.width + enemy.width;
        } else if (enemy.position.x < player.position.x - 60) {
            enemy.velocity.x = 2;
            enemy.attackBox.offset.x = 0;
        } else {
            // Attack range
            if (Math.random() < 0.02) {
                enemy.attack('punch');
            }
        }
    }

    // Collision detection
    if (
        player.isAttacking &&
        rectangularCollision({ rectangle1: player, rectangle2: enemy })
    ) {
        player.isAttacking = false;
        let damage = player.attackType === 'sword' ? 15 : 10;
        enemy.health -= damage;
        document.querySelector('#enemy-health').style.width = enemy.health + '%';

        // Hit flash effect
        c.fillStyle = 'white';
        c.fillRect(enemy.position.x, enemy.position.y, enemy.width, enemy.height);
    }

    if (
        enemy.isAttacking &&
        rectangularCollision({ rectangle1: enemy, rectangle2: player })
    ) {
        enemy.isAttacking = false;
        player.health -= 5;
        document.querySelector('#player-health').style.width = player.health + '%';

        // Hit flash effect
        c.fillStyle = 'white';
        c.fillRect(player.position.x, player.position.y, player.width, player.height);
    }

    // End game based on health
    if (enemy.health <= 0 || player.health <= 0) {
        determineWinner({player, enemy});
    }
}

let gameStarted = false;

function startGame() {
    gameStarted = true;
    document.querySelector('#start-screen').classList.add('hidden');
    document.querySelector('#ui').classList.remove('hidden');
    animate();
}

document.querySelector('#start-button').addEventListener('click', startGame);

window.addEventListener('keydown', (event) => {
    if (gameOver) return;
    switch (event.key) {
        case 'ArrowRight':
            keys.ArrowRight.pressed = true;
            break;
        case 'ArrowLeft':
            keys.ArrowLeft.pressed = true;
            break;
        case 'ArrowUp':
            if (player.velocity.y === 0) player.velocity.y = -20;
            break;
        case 'z':
        case 'Z':
            player.attack('punch');
            break;
        case 'x':
        case 'X':
            player.attack('sword');
            break;
        case 'c':
        case 'C':
            player.transform();
            break;
    }
});

window.addEventListener('keyup', (event) => {
    switch (event.key) {
        case 'ArrowRight':
            keys.ArrowRight.pressed = false;
            break;
        case 'ArrowLeft':
            keys.ArrowLeft.pressed = false;
            break;
    }
});

document.querySelector('#restart-button').addEventListener('click', () => {
    location.reload();
});

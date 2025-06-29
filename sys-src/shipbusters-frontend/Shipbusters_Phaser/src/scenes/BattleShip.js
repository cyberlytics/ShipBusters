export class BattleShip extends Phaser.Scene {

    constructor() {
        super('BattleShip');
    }

    preload() {
        this.load.image('background', 'assets/background.png');
        this.load.image('weiß', 'assets/weiß.PNG');
        this.load.image('carrier_h', 'assets/carrier_X5_H.png');
        this.load.image('carrier_q', 'assets/carrier_X5_Q.png');
        this.load.image('battleship_q', 'assets/battleship_X4_Q.png');
        this.load.image('battleship_h', 'assets/battleship_X4_H.png');
        this.load.image('cruiser_q', 'assets/cruiser_X3_Q.png');
        this.load.image('cruiser_h', 'assets/cruiser_X3_H.png');
        this.load.image('destroyer_q', 'assets/destroyer_X2_Q.png');
        this.load.image('destroyer_h', 'assets/destroyer_X2_H.png');
    }

    create() {
        const availableShipsMAX = 5;
        this.background = this.add.tileSprite(640, 360, 1280, 720, 'background');
        this.ships = this.add.group();
        this.socket = window.socket;
        let availableShips = availableShipsMAX;

        let A = this.fillPlayerArray();

        this.enemyArray = Array.from({ length:11}, () => Array(11).fill(0));

        for(let i = 0; i < 10; i++){
            this.enemyArray[0][i+1] = 800 + i*40;
            for(let a = 0; a < 10; a++){
                if(i == 0){
                    this.enemyArray[a+1][0] = 80 + a*40;
                }
                // Add possibility to click the tiles 
                let tile = this.add.image(820 + i*40, 80 + a*40, 'weiß');
                
                tile.on('pointerdown', () => {
                    if(!tile.marked){
                        // Insert the communication to the other player
                        this.sendHitLocationToServer(i,a);
                        tile.setTint(0x0000ff); // set tile to blue
                        tile.marked = true;
                    }
                });

                tile.on('pointerover', () => {
                if(!tile.marked){
                tile.setTint(0xaaaaaa); // grey on hover
                }
                });
                tile.on('pointerout', () => {
                if(!tile.marked){
                    tile.clearTint(); // reset color
                }
                });

                this.enemyArray[i+1][a+1] = tile;
            }   
        }
        
        this.resetShips(true);

        const resetButton = this.add.text(560,520,'Reset Ships',{
            fontFamily: 'Arial',
            fontSize: '28px',
            color: '#ffffff',
            align: 'center',
            backgroundColor: '#2d2d2d'}).setPadding(10).setOrigin(0.5);
        
        resetButton.setInteractive().on('pointerdown', () => {this.resetShips(); A = this.fillPlayerArray(); availableShips = availableShipsMAX;});

        resetButton.on('pointerover',() =>{
            resetButton.setBackgroundColor('#8d8d8d');
        });

        resetButton.on('pointerout',() =>{
            resetButton.setBackgroundColor('#2d2d2d');
        });

        this.input.on('drag', (pointer, gameObject, dragX, dragY) => {

            //  This will snap our drag to a 40x40 grid

            dragX = Phaser.Math.Snap.To(dragX, 40);
            dragY = Phaser.Math.Snap.To(dragY, 40);

            gameObject.setPosition(dragX, dragY);

        });

        this.input.on('dragend', (pointer, gameObject) => {

            const x = gameObject.x;
            const y = gameObject.y;
            console.log(x);
            console.log(y);
            const shiptype = gameObject.texture.key;
            let shipLength = 0;
            switch(shiptype){
                case 'carrier_q':
                case 'carrier_h':
                    shipLength = 5;
                    break;
                case 'battleship_q':
                case 'battleship_h':
                    shipLength = 4;
                    break;
                case 'cruiser_q':
                case 'cruiser_h':
                    shipLength = 3;
                    break;
                case 'destroyer_q':
                case 'destroyer_h':
                    shipLength = 2;
                    break;
                default:
                    break;
            }

            for(let i = 1; i < 11; i++){
                if(A[0][i] == x){
                    for(let a = 1; a < 11; a++){
                        if(A[a][0] == y){
                            let occu = false;
                            let comb = 0;
                            let lr = shiptype.includes('_q');
                            if(lr) comb = i + shipLength - 1;
                            else comb = a + shipLength - 1;
                            console.log(comb);
                            if(comb < 11){
                                switch(lr){
                                case true:
                                    for(let j = 0; j < shipLength; j++){
                                        if(A[a][i+j] == 1) {
                                            occu = true;
                                            break;
                                        }
                                        A[a][i+j] = 1; //belegt
                                    }
                                    break;
                                case false:
                                    for(let j = 0; j < shipLength; j++){
                                        if(A[a+j][i] == 1) {
                                            occu = true;
                                            break;
                                        }
                                        A[a+j][i] = 1; //belegt
                                    }
                                    break;
                                default:
                                    break;
                                }
                                gameObject.disableInteractive({ draggable:false });
                                // Delete sisterShip
                                if(!occu){
                                    let shipkey = "";
                                    if(lr){
                                        shipkey = shiptype.slice(0,-1) + 'h'; 
                                    }
                                    else{
                                        shipkey = shiptype.slice(0,-1) + 'q'; 
                                    }

                                    this.ships.children.iterate((ship) =>{
                                        if(ship.texture.key == shipkey && ship.input.enabled){
                                            ship.destroy();
                                            return false;
                                        }
                                    });
                                    availableShips -= 1;

                                    if(availableShips == 0){
                                        this.sendShipLocationToServer(A);
                                        resetButton.disableInteractive();
                                        resetButton.setText("Waiting for other Player");
                                    }
                                }
                                else{
                                    A = this.fillPlayerArray();
                                    this.resetShips();
                                    availableShips = availableShipsMAX;
                                }
                                
                            }
                            
                        }
                    } 
                }
                 
            }

        });

        
        this.socket.on("attackResult", ({attackerId, x,y,hit, gameOver, winner, nextTurn}) => {
            if(gameOver){
                if(winner == this.socket.id){
                    this.gameOverPopUp(true);
                }
                else{
                    this.gameOverPopUp(false);
                }
            }

            if(this.socket.id == attackerId){
                if(hit){
                    this.enemyArray[x+1][y+1].setTint(0xff0000); // hit is red
                }
                this.swapTurn(false);
                resetButton.setText("Enemy Turn");
            }    

            if(this.socket.id == nextTurn){
                let xcord = A[0][x+1];
                let ycord = A[y+1][0];
                let tile = this.add.image(xcord + 20, ycord, 'weiß').setDepth(9);
                if(hit){    
                    tile.setTint(0xff0000);
                }
                else{
                    tile.setTint(0xaaaaaa);
                }
                this.swapTurn(true);
                resetButton.setText("Your Turn");
            }
        });

        this.socket.on("matchReady", ({message, firstPlayer, secondPlayer, currentTurn}) => {
            if(this.socket.id == currentTurn){
                this.swapTurn(true);
                resetButton.setText("Your Turn");
            }
            else{
                this.swapTurn(false);
                resetButton.setText("Enemy Turn");
            }
        });
    }

    update() {

    }

    resetShips(first = false) {
        if(!first){
            // delete ships on their current location
            this.ships.clear(true,true);
        }

        // create ships to the right of the board and make them draggable
        // from left to right
        this.ships.add(this.add.image(480, 80,  'carrier_q').setOrigin(0,0.5)); // left middle 
        this.ships.add(this.add.image(480, 160, 'battleship_q').setOrigin(0,0.5));
        this.ships.add(this.add.image(480, 240, 'cruiser_q').setOrigin(0,0.5));
        this.ships.add(this.add.image(480, 320, 'cruiser_q').setOrigin(0,0.5));
        this.ships.add(this.add.image(480, 400, 'destroyer_q').setOrigin(0,0.5));
        
        // from top to bottom
        this.ships.add(this.add.image(40,  515, 'carrier_h').setOrigin(0,0.10));
        this.ships.add(this.add.image(120, 515, 'battleship_h').setOrigin(0,0.11));
        this.ships.add(this.add.image(200, 520, 'cruiser_h').setOrigin(0,0.16));
        this.ships.add(this.add.image(280, 520, 'cruiser_h').setOrigin(0,0.16));
        this.ships.add(this.add.image(360, 520, 'destroyer_h').setOrigin(0,0.25));

        this.ships.children.iterate((ship) =>{
            ship.setInteractive({ draggable:true });
            ship.setDepth(5);
        });
    }

    resetButtonPressed(){
        this.resetShips();
    }

    fillPlayerArray(){
       const A = Array.from({ length:11}, () => Array(11).fill(0));

        for(let i = 0; i < 10; i++){
            A[0][i+1] = 40 + i*40;
            for(let a = 0; a < 10; a++){
                if(i == 0){
                    A[a+1][0] = 80 + a*40;
                }
                this.add.image(60 + a*40, 80 + i*40, 'weiß').setDepth(0);
            }   
        }
        return A;
    }

    // Server functions
    sendHitLocationToServer(x,y){
        let gameId = document.getElementById("lobbyCode").textContent;
        this.socket.emit("attack", {gameId, x,y});
    }

    sendShipLocationToServer(A){
        let gameId = document.getElementById("lobbyCode").textContent;
        console.log(gameId);
        const field = Array.from({ length:10}, () => Array(10).fill(0));
        // clean Array
        for(let i = 0; i < 10; i++) {
            for(let a = 0; a < 10; a++ ){
                field[a][i] = A[a+1][i+1];
            }
        }
        this.socket.emit("submitField", {gameId, field});
    }

    swapTurn(current){
        for(let i = 0; i < 10; i++){
            for(let a = 0; a < 10; a++){
                // Make tiles clickable
                let tile = this.enemyArray[a+1][i+1];
                if(current){
                    tile.setInteractive();
                }
                else{
                    tile.disableInteractive();
                }
            }   
        }        
    }

    gameOverPopUp(iWon){
        const overlay = this.add.tileSprite(640, 360, 1280, 720, 'background').setDepth(10);
        
        let winnerText;
        if(iWon) winnerText = "Game Over! You Won!"; 
        else winnerText = "Game Over! You Lost!";
        const text = this.add.text(640,400, winnerText,{
            fontFamily: 'Arial',
            fontSize: '48px',
            color: '#ffffff',
            align: 'center'}).setOrigin(0.5).setDepth(11);

        const restartButton = this.add.text(640,640,'Reload Tab to Play Again',{
            fontFamily: 'Arial',
            fontSize: '28px',
            color: '#ffffff',
            align: 'center',
            //fixedWidth: 200,
            //fixedHeight: 50,
            backgroundColor: '#2d2d2d'}).setPadding(10).setOrigin(0.5).setDepth(11);
        
        /*restartButton.setInteractive().on('pointerdown', () => {this.scene.restart();});

        restartButton.on('pointerover',() =>{
            restartButton.setBackgroundColor('#8d8d8d');
        });

        restartButton.on('pointerout',() =>{
            restartButton.setBackgroundColor('#2d2d2d');
        });*/
    }
}

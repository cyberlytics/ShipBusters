export class BattleShip extends Phaser.Scene {

    constructor() {
        super('BattleShip');
    }

    preload() {
        this.load.image('background', 'assets/space.png');
        this.load.image('carrier', 'assets/carrier.png');
        this.load.image('weiß', 'assets/weiß.PNG');
    }

    create() {
        this.background = this.add.tileSprite(640, 360, 1280, 720, 'background');
        
        const A = Array.from({ length:11}, () => Array(11).fill(0));

        for(let i = 0; i < 10; i++){
            A[i+1][0] = 200 + i*40;
            for(let a = 0; a < 10; a++){
                if(i == 0){
                    A[0][a+1] = 40 + a*40;
                }
                this.add.image(220 + i*40, 40 + a*40, 'weiß');
            }   
        }

        const ship = this.add.image(640, 620, 'carrier').setOrigin(0,0.5); // left middle 

        ship.setInteractive({ draggable:true});

        this.input.on('drag', (pointer, gameObject, dragX, dragY) => {

            //  This will snap our drag to a 40x40 grid

            dragX = Phaser.Math.Snap.To(dragX, 40);
            dragY = Phaser.Math.Snap.To(dragY, 40);

            gameObject.setPosition(dragX, dragY);

        });

        this.input.on('dragend', (pointer, gameObject) => {

            const x = gameObject.x;
            const y = gameObject.y;
            const shiptype = gameObject.texture.key;
            let shipLength = 0;
            switch(shiptype){
                case 'carrier':
                    shipLength = 4;
                    break;
                default:
                    break;
            }

            for(let i = 1; i < 11; i++){
                if(A[i][0] == x){
                    for(let a = 1; a < 11; a++){
                        if(A[0][a] == y){
                            if(i+shipLength < 11){//direction missing
                                switch(shiptype){
                                case 'carrier':
                                    //insert direction
                                    gameObject.disableInteractive();
                                    for(let j = 0; j < shipLength; j++){
                                        A[i+j][a] = 1; //belegt
                                    }
                                    break;
                                default:
                                    break;
                                }
                            }
                            
                        }
                    } 
                }
                 
            }

        });
    }

    update() {

    }
    
}

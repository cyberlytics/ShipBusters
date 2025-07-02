// eigentlich im Frontend test ordner
import { BattleShip } from '../src/scenes/BattleShip'; 

jest.mock('phaser');

describe('BattleShip Scene', () => {
    let scene;

    beforeEach(() => {
        scene = new BattleShip();
        // Mock Phaser.Scene methods
        scene.add = {
            image: jest.fn().mockReturnValue({ setInteractive: jest.fn(), setDepth: jest.fn(), on: jest.fn(), setTint: jest.fn(), clearTint: jest.fn(), marked: false }),
            text: jest.fn().mockReturnValue({ setPadding: jest.fn().mockReturnValue({}), setOrigin: jest.fn().mockReturnValue({}), setInteractive: jest.fn().mockReturnValue({}), on: jest.fn(), setText: jest.fn(), setBackgroundColor: jest.fn() }),
            tileSprite: jest.fn(),
        };

        scene.socket = {
            emit: jest.fn(),
            on: jest.fn(),
            id: 'mock-socket-id'
        };

        document.body.innerHTML = '<div id="lobbyCode">Bob123</div>'
    });

    test('fillPlayerArray returns correctly structured array', () => {
        const A = scene.fillPlayerArray();
        expect(A.length).toBe(11);
        expect(A[0].length).toBe(11);
        expect(A[0][1]).toBe(40); 
        expect(A[1][0]).toBe(80); 
    });

    test('sendShipLocationToServer emits submitField with cleaned array', () => {
        const array = Array.from({ length: 11 }, () => Array(11).fill(0));
        scene.sendShipLocationToServer(array);
        expect(scene.socket.emit).toHaveBeenCalledWith('submitField', expect.any(Array));
    });

    test('resetShips initializes ships', () => {
        scene.resetShips();
        expect(scene.ships.add).toHaveBeenCalled(); 
    });

    test('gameOverPopUp should create overlay, text, and restart button', () => {
        const mockScene = {
            add: {
                tileSprite: jest.fn(() => ({ setDepth: jest.fn() })),
                text: jest.fn(() => ({
                    setOrigin: jest.fn().mockReturnThis(),
                    setDepth: jest.fn().mockReturnThis(),
                    setInteractive: jest.fn().mockReturnThis(),
                    setPadding: jest.fn().mockReturnThis(),
                    setBackgroundColor: jest.fn().mockReturnThis()
                }))
            }
        };

        // Funktion aufrufen
        gameOverPopUp.call(mockScene, true);

        expect(mockScene.add.tileSprite).toHaveBeenCalledWith(640, 360, 1280, 720, 'background');
        expect(mockScene.add.text).toHaveBeenCalledWith(640, 400, "Game Over! You Won!");
        expect(mockScene.add.text).toHaveBeenCalledWith(640, 640, "Reload Tab to Play Again");
    });

    test('sendHitLocationToServer emits hits with coordinates', () => {
        scene.sendShipLocationToServer(0,0);
        expect(scene.socket.emit).toHaveBeenCalledWith("attack", {
            gameId: 'Bob123', 
            x: 0, 
            y: 0 
        });
    });

    test('swapTurn(true) enables interactivity on all enemy tiles', () => {
        scene.enemyArray = Array.from({ length: 11 }, () =>
            Array.from({ length: 11 }, () => ({
            setInteractive: jest.fn(),
            disableInteractive: jest.fn(),
            }))
        );

        scene.swapTurn(true);

        for (let i = 0; i < 10; i++) {
            for (let a = 0; a < 10; a++) {
            expect(scene.enemyArray[a+1][i+1].setInteractive).toHaveBeenCalled();
            expect(scene.enemyArray[a+1][i+1].disableInteractive).not.toHaveBeenCalled();
            }
        }
    });


    test('swapTurn(false) disables interactivity on all enemy tiles', () => {
        scene.enemyArray = Array.from({ length: 11 }, () =>
            Array.from({ length: 11 }, () => ({
            setInteractive: jest.fn(),
            disableInteractive: jest.fn(),
            }))
        );

        scene.swapTurn(false);

        for (let i = 0; i < 10; i++) {
            for (let a = 0; a < 10; a++) {
            expect(scene.enemyArray[a+1][i+1].disableInteractive).toHaveBeenCalled();
            expect(scene.enemyArray[a+1][i+1].setInteractive).not.toHaveBeenCalled();
            }
        }
    });
});
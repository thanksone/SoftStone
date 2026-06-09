const { ccclass, property } = cc._decorator;

import GameManager from './GameManager';

@ccclass
export default class MushroomController extends cc.Component {
	@property
	public scoreValue: number = 1000;

	@property
	public makePlayerBig: boolean = true;

	@property(cc.AudioSource)
	public collectSound: cc.AudioSource = null;

	private rb: cc.RigidBody = null;
	private collected: boolean = false;
	private initialPosition: cc.Vec2 = cc.v2(0, 0);
	private initialScaleX: number = 1;
	private initialScaleY: number = 1;

	onLoad() {
		this.rb = this.getComponent(cc.RigidBody);
		this.initialPosition = cc.v2(this.node.x, this.node.y);
		this.initialScaleX = this.node.scaleX;
		this.initialScaleY = this.node.scaleY;

		if (this.rb) {
			this.rb.enabledContactListener = true;
			this.rb.gravityScale = 0;
			this.rb.linearVelocity = cc.v2(0, 0);
		}

		const collider = this.getComponent(cc.PhysicsCollider);
		if (collider) collider.sensor = true;

		this.node.zIndex = 30;
		cc.director.on('level_start', this.resetMushroom, this);
	}

	onDestroy() {
		cc.director.off('level_start', this.resetMushroom, this);
	}

	update() {
		if (this.collected) return;
		if (!GameManager.instance || !GameManager.instance.isPlaying) return;

		if (this.rb) this.rb.linearVelocity = cc.v2(0, 0);

		const player = cc.find('Canvas/World/Player');
		if (player && this.node.getBoundingBoxToWorld().intersects(player.getBoundingBoxToWorld())) {
			this.collectByPlayer(player);
		}
	}

	onBeginContact(contact: cc.PhysicsContact, selfCollider: cc.PhysicsCollider, otherCollider: cc.PhysicsCollider) {
		const player: any = otherCollider.node.getComponent('PlayerController');
		if (player) {
			this.collectByPlayer(otherCollider.node);
		}
		contact.disabled = true;
	}

	onPreSolve(contact: cc.PhysicsContact) {
		contact.disabled = true;
	}

	private collectByPlayer(playerNode: cc.Node) {
		if (this.collected) return;

		const player: any = playerNode.getComponent('PlayerController');
		if (this.makePlayerBig && player && typeof player.growBig === 'function') {
			player.growBig();
		}

		this.collect();
	}

	public collect() {
		if (this.collected) return;

		this.collected = true;
		if (this.collectSound) this.collectSound.play();
		else GameManager.playEffect('audio/PowerUp');
		if (GameManager.instance) GameManager.instance.addScore(this.scoreValue);

		this.node.active = false;
	}

	private resetMushroom() {
		this.collected = false;
		this.node.active = true;
		this.node.setPosition(this.initialPosition.x, this.initialPosition.y);
		this.node.scaleX = this.initialScaleX;
		this.node.scaleY = this.initialScaleY;

		const collider = this.getComponent(cc.PhysicsCollider);
		if (collider) {
			collider.enabled = true;
			collider.sensor = true;
		}

		if (this.rb) {
			this.rb.enabled = true;
			this.rb.enabledContactListener = true;
			this.rb.gravityScale = 0;
			this.rb.linearVelocity = cc.v2(0, 0);
			this.rb.angularVelocity = 0;
		}
	}
}

const { ccclass, property } = cc._decorator;

import GameManager from './GameManager';

@ccclass
export default class BlockController extends cc.Component {
	@property
	public damageCooldown: number = 0.6;

	@property(cc.AudioSource)
	public hitSound: cc.AudioSource = null;

	private playerNode: cc.Node = null;
	private damageTimer: number = 0;

	onLoad() {
		const rb = this.getComponent(cc.RigidBody);
		if (rb) {
			rb.enabledContactListener = true;
			rb.gravityScale = 0;
		}

		const collider = this.getComponent(cc.PhysicsCollider);
		if (collider) {
			collider.sensor = false;
		}

		cc.director.on('level_start', this.resetHazard, this);
	}

	start() {
		this.playerNode = cc.find('Canvas/World/Player');
	}

	onDestroy() {
		cc.director.off('level_start', this.resetHazard, this);
	}

	update(dt: number) {
		if (this.damageTimer > 0) this.damageTimer -= dt;
		if (!GameManager.instance || !GameManager.instance.isPlaying) return;

		if (!this.playerNode || !this.playerNode.isValid) {
			this.playerNode = cc.find('Canvas/World/Player');
		}
		if (!this.playerNode) return;

		if (this.node.getBoundingBoxToWorld().intersects(this.playerNode.getBoundingBoxToWorld())) {
			this.damagePlayer(this.playerNode);
		}
	}

	onBeginContact(contact: cc.PhysicsContact, selfCollider: cc.PhysicsCollider, otherCollider: cc.PhysicsCollider) {
		const player: any = otherCollider.node.getComponent('PlayerController');
		if (player) {
			this.damagePlayer(otherCollider.node);
		}
	}

	private damagePlayer(playerNode: cc.Node) {
		if (this.damageTimer > 0) return;
		if (!GameManager.instance || !GameManager.instance.isPlaying) return;

		const player: any = playerNode.getComponent('PlayerController');
		if (!player || typeof player.takeDamage !== 'function') return;

		this.damageTimer = this.damageCooldown;
		if (this.hitSound) this.hitSound.play();
		else GameManager.playEffect('audio/loseOneLife');
		player.takeDamage(false);
	}

	private resetHazard() {
		this.damageTimer = 0;
		this.unscheduleAllCallbacks();
	}
}

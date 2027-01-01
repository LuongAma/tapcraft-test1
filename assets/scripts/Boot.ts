// Starter game from com.amanotes.tapcraft-kit: tap as often as you can in 10 seconds.
// It walks the Tap Craft contract once: tc.ready() when the menu accepts input, gameplayStart / gameplayStop
// around each round, an interstitial at the break, storage for the best score, haptics on every tap, and
// pause / resume through tc.lifecycle.state. The kit itself boots, reports the first frame and writes storage
// to disk. Replace the game; keep tc.ready() and the gameplay calls.
import { _decorator, Color, Component, Label, Node, UITransform, game } from 'cc';
import { HapticImpact, LifecycleState, tc } from 'tapcraft';
import type { Unsubscribe } from 'tapcraft';

const { ccclass } = _decorator;
const ROUND_SECONDS = 10;

interface Progress {
    best: number;
}

@ccclass('Boot')
export class Boot extends Component {
    private title: Label | null = null;
    private hint: Label | null = null;
    private progress: Progress = { best: 0 };
    private taps = 0;
    private timeLeft = 0;
    private playing = false;
    private paused = false;
    private unwatch: Unsubscribe | null = null;

    override start(): void {
        game.frameRate = 60;
        this.title = this.label('Loading…', 120, 64);
        this.hint = this.label('', -60, 36);

        this.progress = tc.storage.getJson<Progress>('progress', { best: 0 });
        // Paused while the app covers the game (its menu, the background, an ad). Called now, then on every change.
        this.unwatch = tc.lifecycle.state.watch((state) => (this.paused = state === LifecycleState.Paused));

        this.node.on(Node.EventType.TOUCH_END, () => this.onTap());
        this.showMenu();
        // Next frame, once the menu has drawn: the app hides its loading screen, the game accepts input.
        this.scheduleOnce(() => tc.ready(), 0);
    }

    override update(dt: number): void {
        if (!this.playing || this.paused) return;
        this.timeLeft -= dt;
        if (this.timeLeft <= 0) void this.endRound();
        else this.setText(`${this.taps}`, `${Math.ceil(this.timeLeft)} s`);
    }

    override onDestroy(): void {
        this.node.off(Node.EventType.TOUCH_END);
        this.unwatch?.();
    }

    private onTap(): void {
        if (this.paused) return;
        if (this.playing) {
            this.taps += 1;
            tc.haptics.impact(HapticImpact.Light); // does nothing without a haptic engine
            return;
        }
        this.taps = 0;
        this.timeLeft = ROUND_SECONDS;
        this.playing = true;
        tc.lifecycle.gameplayStart();
    }

    private async endRound(): Promise<void> {
        this.playing = false;
        tc.lifecycle.gameplayStop();
        if (this.taps > this.progress.best) {
            this.progress = { best: this.taps };
            tc.storage.setJson('progress', this.progress); // the kit writes it to disk
        }
        this.setText(`${this.taps} taps`, '…');
        await tc.ads.showInterstitial('round_end'); // every result continues the game
        this.showMenu();
    }

    private showMenu(): void {
        this.setText('Tap to play', `Best: ${this.progress.best}`);
    }

    private setText(title: string, hint: string): void {
        if (this.title) this.title.string = title;
        if (this.hint) this.hint.string = hint;
    }

    private label(text: string, y: number, size: number): Label {
        const node = new Node('Label');
        node.addComponent(UITransform).setContentSize(640, size * 1.5);
        node.setPosition(0, y, 0);
        this.node.addChild(node);
        const label = node.addComponent(Label);
        label.string = text;
        label.fontSize = size;
        label.lineHeight = size * 1.2;
        label.color = new Color(236, 241, 255, 255);
        return label;
    }
}

/* global AFRAME */

/**
 * Component to handle door interactions (Open/Close).
 * Uses A-Frame's animation system.
 */
AFRAME.registerComponent('interactive-door', {
    schema: {
        axis: { type: 'string', default: 'x' }, // x, y, z
        distance: { type: 'number', default: 1.5 }, // distance to slide OR degrees to rotate if axis is 'y' and we detect rotation
        duration: { type: 'number', default: 1000 },
        trigger: { type: 'string', default: 'click' },
        type: { type: 'string', default: 'slide' } // 'slide' or 'rotate'
    },

    init: function () {
        this.isOpen = false;
        this.originalAttr = this.data.type === 'slide' ? { ...this.el.getAttribute('position') } : { ...this.el.getAttribute('rotation') };
        this.targetAttr = { ...this.originalAttr };

        if (this.data.type === 'slide') {
            if (this.data.axis === 'x') this.targetAttr.x += this.data.distance;
            else if (this.data.axis === 'y') this.targetAttr.y += this.data.distance;
            else if (this.data.axis === 'z') this.targetAttr.z += this.data.distance;
        } else {
            if (this.data.axis === 'y') this.targetAttr.y += this.data.distance;
            else if (this.data.axis === 'x') this.targetAttr.x += this.data.distance;
            else if (this.data.axis === 'z') this.targetAttr.z += this.data.distance;
        }

        this.el.addEventListener(this.data.trigger, () => {
            this.toggle();
        });

        this.el.addEventListener('mouseenter', () => {
            this.el.sceneEl.canvas.style.cursor = 'pointer';
        });
        this.el.addEventListener('mouseleave', () => {
            this.el.sceneEl.canvas.style.cursor = 'default';
        });
    },

    toggle: function () {
        const target = this.isOpen ? this.originalAttr : this.targetAttr;
        const prop = this.data.type === 'slide' ? 'position' : 'rotation';

        this.el.setAttribute('animation', {
            property: prop,
            to: `${target.x} ${target.y} ${target.z}`,
            dur: this.data.duration,
            easing: 'easeInOutQuad'
        });

        this.isOpen = !this.isOpen;
    }
});

/**
 * Component for stovetop glow effect
 */
AFRAME.registerComponent('stovetop-glow', {
    init: function () {
        this.isOn = false;
        this.el.addEventListener('click', () => {
            this.isOn = !this.isOn;
            const burners = this.el.querySelectorAll('.burner');
            burners.forEach(burner => {
                burner.setAttribute('material', 'emissive', this.isOn ? '#FF3D00' : '#000');
                burner.setAttribute('material', 'emissiveIntensity', this.isOn ? 2 : 0);
            });
        });
    }
});

/**
 * Component for interactive lamps
 */
AFRAME.registerComponent('interactive-lamp', {
    init: function () {
        this.isOn = false;
        this.el.addEventListener('click', () => {
            this.isOn = !this.isOn;
            const light = this.el.querySelector('.lamp-light');
            const shade = this.el.querySelector('.lamp-shade');
            if (light) light.setAttribute('light', 'intensity', this.isOn ? 1.5 : 0);
            if (shade) {
                shade.setAttribute('material', 'emissive', this.isOn ? '#FFF9C4' : '#000');
                shade.setAttribute('material', 'emissiveIntensity', this.isOn ? 0.5 : 0);
            }
        });
    }
});

/**
 * Component for slow swaying animation (Curtains)
 */
AFRAME.registerComponent('sway-animation', {
    schema: {
        speed: { type: 'number', default: 1 },
        magnitude: { type: 'number', default: 2 }
    },
    tick: function (time, timeDelta) {
        const sway = Math.sin(time / 2000 * this.data.speed) * this.data.magnitude;
        this.el.object3D.rotation.z = THREE.MathUtils.degToRad(sway);
    }
});

/**
 * Component for realistic water surface animation.
 */
AFRAME.registerComponent('water-animation', {
    schema: {
        speed: { type: 'number', default: 1.0 },
        scale: { type: 'number', default: 1.0 }
    },
    init: function () {
        this.initialY = this.el.getAttribute('position').y;
    },
    tick: function (time, timeDelta) {
        const offset = Math.sin(time * 0.001 * this.data.speed);
        this.el.object3D.position.y = this.initialY + (offset * 0.02 * this.data.scale);
        const opacity = 0.8 + (offset * 0.1);
        this.el.setAttribute('opacity', opacity);
    }
});

/**
 * Logic to switch lights on/off
 */
AFRAME.registerComponent('light-switch', {
    init: function () {
        this.isOn = true;
        this.el.addEventListener('click', () => {
            const lights = document.querySelectorAll('[light]');
            this.isOn = !this.isOn;
            lights.forEach(light => {
                const id = light.getAttribute('id') || '';
                if (id.includes('interior')) {
                    light.setAttribute('visible', this.isOn);
                }
            });
        });
    }
});

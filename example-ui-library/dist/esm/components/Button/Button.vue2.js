var script = {
  name: 'Button',
  props: {
    type: {
      type: String,
      default: 'default',
      validator: (value) => ['default', 'primary', 'success', 'warning', 'danger'].includes(value)
    },
    disabled: {
      type: Boolean,
      default: false
    }
  }
};

export { script as default };
//# sourceMappingURL=Button.vue2.js.map

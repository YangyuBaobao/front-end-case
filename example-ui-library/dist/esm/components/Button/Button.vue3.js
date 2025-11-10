import { createElementBlock, openBlock, normalizeClass, renderSlot } from 'vue';

const _hoisted_1 = ["disabled"];

function render(_ctx, _cache, $props, $setup, $data, $options) {
  return (openBlock(), createElementBlock("button", {
    class: normalizeClass(['btn', `btn-${$props.type}`, { 'btn-disabled': $props.disabled }]),
    disabled: $props.disabled
  }, [
    renderSlot(_ctx.$slots, "default")
  ], 10 /* CLASS, PROPS */, _hoisted_1))
}

export { render };
//# sourceMappingURL=Button.vue3.js.map

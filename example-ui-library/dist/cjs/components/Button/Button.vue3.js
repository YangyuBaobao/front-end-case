'use strict';

var vue = require('vue');

const _hoisted_1 = ["disabled"];

function render(_ctx, _cache, $props, $setup, $data, $options) {
  return (vue.openBlock(), vue.createElementBlock("button", {
    class: vue.normalizeClass(['btn', `btn-${$props.type}`, { 'btn-disabled': $props.disabled }]),
    disabled: $props.disabled
  }, [
    vue.renderSlot(_ctx.$slots, "default")
  ], 10 /* CLASS, PROPS */, _hoisted_1))
}

exports.render = render;
//# sourceMappingURL=Button.vue3.js.map

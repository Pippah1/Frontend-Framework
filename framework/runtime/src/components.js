import { DOM_TYPES } from './h';

// defineComponent just wraps a render function so we can call it like a tag
export function defineComponent(render) {
  function Component(props, children) {
    if (!props) props = {};
    if (!children) children = [];
    return render(props, children);
  }

  Component.isComponent = true;
  return Component;
}

// Form component generator
export function defineFormComponent(options) {
  if (!options) options = {};
  var tag = options.tag || 'form';
  var fields = options.fields || [];
  var onSubmit = options.onSubmit;
  var baseProps = options.props || {};

  return defineComponent(function(props, children) {
    if (!props) props = {};
    if (!children) children = [];

    // Merge baseProps and instance props (shallow)
    var merged = {};
    for (var k in baseProps) { merged[k] = baseProps[k]; }
    for (var k2 in props) { merged[k2] = props[k2]; }

    function handleSubmit(e) {
      if (!onSubmit && !merged.onSubmit) return;
      e.preventDefault();
      var data = {};
      var elements = e.target.elements;
      
      for (var i = 0; i < elements.length; i++) {
        var el = elements[i];
        if (!el.name) continue;
        if (el.type === 'checkbox') {
          data[el.name] = el.checked;
        } else if (el.type === 'radio') {
          if (el.checked) data[el.name] = el.value;
        } else {
          data[el.name] = el.value;
        }
      }
      var submitFn = merged.onSubmit || onSubmit;
      if (submitFn) submitFn(data, e);
    }

    // Build event map
    var events = {};
    if (merged.on) {
      for (var ev in merged.on) {
        events[ev] = merged.on[ev];
      }
    }
    events.submit = handleSubmit;

    // Build field nodes (VNode objects)
    var fieldNodes = fields.map(function(f) {
      var fieldTag = f.tag || 'input';
      var fieldProps = {};
      for (var key in f) {
        if (key !== 'tag') fieldProps[key] = f[key];
      }
      return { tag: fieldTag, props: fieldProps, children: [], type: DOM_TYPES.ELEMENT };
    });

    return {
      tag: tag,
      props: Object.assign({}, merged, { on: events }),
      children: fieldNodes.concat(children),
      type: DOM_TYPES.ELEMENT
    };
  });
}

# 🚀 Getting Started

Follow these steps to set up and preview the project:

1. Install root deps
	```bash
	npm install
	```
2. Install runtime deps
	```bash
	npm --prefix framework/runtime install
	```
3. Build framework bundle
	```bash
	npm --prefix framework/runtime run build
	```
4. Serve examples
	```bash
	npm run serve:examples
	```
5. In browser open:
	- examples/framework-test/test.html (basic counter)
	- or examples/framework-test/full-demo.html (full demo)

Optional: run tests
```bash
npm --prefix packages/runtime test
```

Done.


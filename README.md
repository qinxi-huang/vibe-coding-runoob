# Vibe Coding Runoob

## Project Overview
Vibe Coding Runoob is a Vue 3 application built with Vite and styled using Tailwind CSS. This project serves as a task management tool that allows users to manage their tasks efficiently.

## Features
- A responsive navigation bar with the title "Vibe Coding Runoob".
- A central area to display a list of tasks.
- Task management capabilities including adding, updating, and deleting tasks.

## Technologies Used
- Vue 3
- Vite
- Tailwind CSS
- TypeScript

## Project Structure
```
vibe-coding-runoob
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── tsconfig.json
├── tsconfig.node.json
├── vite.config.ts
├── src
│   ├── App.vue
│   ├── main.ts
│   ├── assets
│   ├── components
│   │   └── HelloWorld.vue
│   └── styles
│       └── index.css
└── README.md
```

## Setup Instructions
1. Clone the repository:
   ```
   git clone <repository-url>
   cd vibe-coding-runoob
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Run the development server:
   ```
   npm run dev
   ```

4. Open your browser and navigate to `http://localhost:3000` to see the application in action.

## 微信小程序

原生微信小程序代码位于 `miniprogram` 目录，AppID 已配置为 `wx4a578eb2c34749ae`。

使用微信开发者工具导入项目根目录下的 `miniprogram` 文件夹，即可预览总览、资产分配、大盘指数和股息推荐页面。当前版本使用本地示例数据；如需接入实时行情或微信云开发，请在后端配置接口和权限，不要把 AppSecret 写入前端代码。

## Usage
- The application will initially display a list of dummy tasks.
- You can manage tasks by implementing the necessary functionality in the components.

## Contributing
Contributions are welcome! Please open an issue or submit a pull request for any enhancements or bug fixes.

## License
This project is licensed under the MIT License.
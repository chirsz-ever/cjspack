; (function (files) {
    "use strict";
    /**
     * @param {string} path 
     * @returns {string}
     */
    function dirname(path) {
        if (path.length === 0) {
            // 如果输入为空字符串，返回当前目录（'.'）
            return '.';
        }

        // 将多个连续的 '/' 合并为单个 '/'
        path = path.replace(/\/+/g, '/');

        // 去除路径末尾的分隔符（如果有），除非路径是根目录 '/'
        if (path !== '/') {
            while (path.endsWith('/')) {
                path = path.slice(0, -1);
            }
        }

        // 找到最后一个路径分隔符的位置
        const lastSeparatorIndex = path.lastIndexOf('/');

        if (lastSeparatorIndex === -1) {
            // 如果没有路径分隔符，返回当前目录（'.'）
            return '.';
        }

        if (lastSeparatorIndex === 0) {
            // 如果路径分隔符在开头（例如 '/usr'），返回根目录 '/'
            return '/';
        }

        return path.slice(0, lastSeparatorIndex);
    }

    // if want `path.resolve`, use `resolve(process.cwd(), ...paths)`
    /**
     * 
     * @param  {...string} paths 
     * @returns {string}
     */
    function resolve(...paths) {
        var i = 0;
        for (i = 0; i < paths.length; ++i) {
            if (typeof paths[i] !== 'string') {
                throw new TypeError('The "paths[' + i + ']" argument must be of type string. Received type ' + typeof paths[i] + ' (' + paths[i] + ')');
            }
        }

        for (i = paths.length - 1; i >= 0 && paths[i][0] != '/'; --i) { }
        var hasAbsolutePath = i >= 0;
        if (i < 0) {
            // throw new Error('no absolute path found');
            i = 0;
        }

        var segs = [];
        for (; i < paths.length; ++i) {
            for (const seg of paths[i].split('/')) {
                if (seg == '.' || seg == '') {
                    continue;
                } else if (seg == '..') {
                    segs.pop();
                } else {
                    segs.push(seg);
                }
            }
        }

        var resolvedPath = segs.join('/');
        if (hasAbsolutePath) {
            resolvedPath = '/' + resolvedPath;
        }

        return resolvedPath;
    }

    var requireCache = {};

    /**
     * 
     * @param {string} base, basedir
     * @param {string} path, relative path
     * @returns 
     */
    function require_relative(base, path) {
        if (path[0] !== ".") {
            throw new Error("require(\"" + path + "\"): Only relative paths are supported");
        }
        var fullPath = resolve(base, path);
        if (!fullPath.endsWith('.js')) {
            fullPath = fullPath + '.js';
        }
        if (requireCache[fullPath]) {
            return requireCache[fullPath].exports;
        }
        var module = { exports: {} };
        requireCache[fullPath] = module; // Avoid circular dependency
        var dname = dirname(fullPath);
        var require = require_relative.bind(null, dname);
        // console.debug("call " + fullPath);
        files[fullPath](module.exports, require, module, fullPath, dname);
        return module.exports;
    }

    module.exports = require_relative("", "#index.js");
})("#files");

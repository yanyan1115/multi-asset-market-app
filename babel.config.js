module.exports = function(api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      // 注意：reanimated 插件必须放在最后
      'react-native-reanimated/plugin',
    ],
  };
};
import { AssetManager, assetManager, resources } from 'cc';
import { bundleLoader } from './BundleLoader';
import { routes } from './PackagePlan';

const open = bundleLoader<AssetManager.Bundle>(
  (name) =>
    new Promise((resolve, reject) =>
      assetManager.loadBundle(name, (error, bundle) => (error ? reject(error) : resolve(bundle))),
    ),
);

export function assetsFor(name: string) {
  return routes[name] ? open(routes[name]) : Promise.resolve(resources);
}

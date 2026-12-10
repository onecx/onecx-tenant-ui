import { provideHttpClient } from '@angular/common/http'
import { provideHttpClientTesting } from '@angular/common/http/testing'
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing'
import { TranslateService } from '@ngx-translate/core'
import { of } from 'rxjs'

import { AppStateService } from '@onecx/angular-integration-interface'
import { provideTranslateTestingService } from '@onecx/angular-testing'

import { prepareUrlPath } from '../../utils/image.utils'
import { ImageContainerComponent } from './image-container.component'

class MockAppStateService {
  currentMfe$ = of({
    remoteBaseUrl: '/base/'
  })
}

describe('ImageContainerComponent', () => {
  let component: ImageContainerComponent
  let fixture: ComponentFixture<ImageContainerComponent>
  let mockAppStateService: MockAppStateService

  function initTestComponent(): void {
    fixture = TestBed.createComponent(ImageContainerComponent)
    component = fixture.componentInstance
    fixture.detectChanges()
  }

  beforeEach(waitForAsync(() => {
    mockAppStateService = new MockAppStateService()

    jest.spyOn(globalThis, 'postMessage').mockImplementation(() => undefined)

    TestBed.configureTestingModule({
      imports: [ImageContainerComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideTranslateTestingService({
          de: require('src/assets/i18n/de.json'),
          en: require('src/assets/i18n/en.json')
        }),
        { provide: AppStateService, useValue: mockAppStateService }
      ]
    }).compileComponents()

    const translate = TestBed.inject(TranslateService)
    translate.setFallbackLang('en')
  }))

  afterEach(() => {
    jest.restoreAllMocks()
  })

  beforeEach(() => {
    initTestComponent()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
    expect(component['defaultImageUrl']).toBe('/base/assets/images/tenant.png')
  })

  describe('on changes', () => {
    it('should use imageUrl as URL when provided', () => {
      component.imageUrl = 'https://host/path-to-image'

      component.ngOnChanges()

      expect(component.url).toBe(component.imageUrl)
    })

    it('should use default URL if image URL is invalid', () => {
      component.imageUrl = 'https://host'

      component.ngOnChanges()

      expect(component.url).toBe(component['defaultImageUrl'])
    })

    it('should use imageUrl as URL if was set', () => {
      component.bffUrl = '/basePath/path-to-logo'

      component.ngOnChanges()

      expect(component.url).toBe(component.bffUrl)
    })

    it('should use default URL if no URL is provided', () => {
      component.imageUrl = undefined
      component.bffUrl = undefined

      component.ngOnChanges()

      expect(component.url).toBe(component['defaultImageUrl'])
    })
  })

  describe('loading results', () => {
    it('should emit a success if image could be loaded', () => {
      jest.spyOn(component.imageLoadResult, 'emit')

      component.url = '/bff-url'
      component.onImageLoadSuccess()

      expect(component.imageLoadResult.emit).toHaveBeenCalledWith(true)
    })

    it('should use bff URL and emit an error if external image could not be loaded', () => {
      jest.spyOn(component.imageLoadResult, 'emit')

      component.url = '/external/url'
      component['urlType'] = 'ext-url'
      component.bffUrl = '/bff/url'

      component.onImageLoadError()

      expect(component.url).toBe(component.bffUrl)
      expect(component['urlType']).toBe('bff-url')
      expect(component.imageLoadResult.emit).toHaveBeenCalledWith(false)
    })

    it('should use default URL and emit an error if external image could not be loaded and no bff URL', () => {
      jest.spyOn(component.imageLoadResult, 'emit')

      component['defaultImageUrl'] = 'default-url'
      component.url = '/external/url'
      component['urlType'] = 'ext-url'
      component.bffUrl = undefined

      component.onImageLoadError()

      expect(component.url).toBe(component['defaultImageUrl'])
      expect(component['urlType']).toBe('def-url')
      expect(component.imageLoadResult.emit).toHaveBeenCalledWith(false)
    })

    it('should use default URL and emit an error if bff image could not be loaded', () => {
      jest.spyOn(component.imageLoadResult, 'emit')

      component.url = '/bff/url'
      component['urlType'] = 'bff-url'
      component['defaultImageUrl'] = '/default/url'

      component.onImageLoadError()

      expect(component.url).toBe(component['defaultImageUrl'])
      expect(component['urlType']).toBe('def-url')
      expect(component.imageLoadResult.emit).toHaveBeenCalledWith(false)
    })
  })
})

describe('prepareUrlPath', () => {
  it('should return joined path when both url and path are provided', () => {
    expect(prepareUrlPath('http://example.com', '/assets/img')).toBe('http://example.com/assets/img')
  })

  it('should return joined path when url and path are undefined', () => {
    expect(prepareUrlPath(undefined, '/assets/img')).toBeUndefined()
  })
})

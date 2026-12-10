import { provideHttpClient } from '@angular/common/http'
import { provideHttpClientTesting } from '@angular/common/http/testing'
import { TestBed } from '@angular/core/testing'
import {
  provideTranslateLoader,
  provideTranslateService,
  TranslateLoader,
  TranslationObject
} from '@ngx-translate/core'
import { MessageService } from 'primeng/api'
import { of } from 'rxjs'

import { AppComponent } from './app.component'

class TestTranslateLoader extends TranslateLoader {
  private readonly translations: Record<string, TranslationObject> = {
    de: require('../assets/i18n/de.json'),
    en: require('../assets/i18n/en.json')
  }

  getTranslation(language: string) {
    return of(this.translations[language] ?? {})
  }
}

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideTranslateService({
          fallbackLang: 'en',
          lang: 'en',
          loader: provideTranslateLoader(TestTranslateLoader)
        }),
        MessageService
      ]
    }).compileComponents()
  })

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent)
    const app = fixture.componentInstance
    expect(app).toBeTruthy()
  })
})
